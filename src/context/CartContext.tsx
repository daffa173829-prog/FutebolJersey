import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, Jersey, JerseySize } from '../types';
import { calculateCartTotals } from '../utils/formatters';

interface CartContextValue {
  items: CartItem[];
  totalItem: number;
  subtotal: number;
  ongkosKirim: number;
  totalAkhir: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (jersey: Jersey, ukuran: JerseySize, jumlah: number) => void;
  updateQuantity: (jerseyId: string, ukuran: JerseySize, jumlah: number) => void;
  removeFromCart: (jerseyId: string, ukuran: JerseySize) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = 'futeboljersey_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const addToCart = useCallback((jersey: Jersey, ukuran: JerseySize, jumlah: number) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.jerseyId === jersey.id && item.ukuran === ukuran,
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        const current = updated[existingIndex];
        const nextQty = Math.min(current.stokMaks, current.jumlah + jumlah);
        updated[existingIndex] = { ...current, jumlah: nextQty };
        return updated;
      }
      return [
        ...prev,
        {
          jerseyId: jersey.id,
          namaJersey: jersey.namaJersey,
          klub: jersey.klub,
          kategori: jersey.kategori,
          ukuran,
          hargaSatuan: jersey.harga,
          jumlah: Math.min(Math.max(1, jumlah), Math.max(1, jersey.stok)),
          stokMaks: Math.max(1, jersey.stok),
          gambarUrl: jersey.gambarUrl,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback(
    (jerseyId: string, ukuran: JerseySize, jumlah: number) => {
      if (jumlah <= 0) {
        setItems((prev) =>
          prev.filter((item) => !(item.jerseyId === jerseyId && item.ukuran === ukuran)),
        );
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.jerseyId === jerseyId && item.ukuran === ukuran
            ? { ...item, jumlah: Math.min(jumlah, item.stokMaks) }
            : item,
        ),
      );
    },
    [],
  );

  const removeFromCart = useCallback((jerseyId: string, ukuran: JerseySize) => {
    setItems((prev) =>
      prev.filter((item) => !(item.jerseyId === jerseyId && item.ukuran === ukuran)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItem: totals.totalItem,
        subtotal: totals.subtotal,
        ongkosKirim: totals.ongkosKirim,
        totalAkhir: totals.totalAkhir,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart harus digunakan di dalam CartProvider.');
  }
  return ctx;
}
