import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { createOrderWithDetails } from '../services/orderService';
import { CheckoutFormInput, Order } from '../types';
import { formatRupiah, validateCheckoutInput } from '../utils/formatters';
import { JerseyImage } from './JerseyImage';

interface CartDrawerProps {
  onRequireAuth: () => void;
  onOrderCreated: () => void;
}

export function CartDrawer({ onRequireAuth, onOrderCreated }: CartDrawerProps) {
  const { firebaseUser, profile } = useAuth();
  const {
    items,
    totalItem,
    subtotal,
    ongkosKirim,
    totalAkhir,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [form, setForm] = useState<CheckoutFormInput>({
    namaPenerima: '',
    nomorTelepon: '',
    alamatPengiriman: '',
    kota: '',
    kodePos: '',
    catatan: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (profile) {
      setForm((prev) => ({
        namaPenerima: prev.namaPenerima || profile.namaLengkap || '',
        nomorTelepon: prev.nomorTelepon || profile.nomorTelepon || '',
        alamatPengiriman: prev.alamatPengiriman || profile.alamat || '',
        kota: prev.kota || profile.kota || '',
        kodePos: prev.kodePos || profile.kodePos || '',
        catatan: prev.catatan,
      }));
    }
  }, [profile]);

  if (!isCartOpen) return null;

  const handleClose = () => {
    setIsCartOpen(false);
    if (step === 'success') {
      setStep('cart');
      setCreatedOrder(null);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!firebaseUser) {
      onRequireAuth();
      return;
    }

    const validationErrors = validateCheckoutInput(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const order = await createOrderWithDetails({
        userId: firebaseUser.uid,
        emailPemesan: firebaseUser.email || profile?.email || 'pelanggan@futeboljersey.id',
        checkout: form,
        items,
      });
      setCreatedOrder(order);
      clearCart();
      setStep('success');
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Gagal membuat pesanan. Silakan periksa kembali data Anda.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-[#0b1933] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                aria-label="Kembali ke daftar keranjang"
                onClick={() => setStep('cart')}
                className="p-1 rounded hover:bg-white/10"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 id="cart-drawer-title" className="font-display text-lg font-bold">
              {step === 'cart'
                ? `Keranjang Belanja (${totalItem})`
                : step === 'checkout'
                  ? 'Alamat Pengiriman'
                  : 'Pesanan Diterima'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup keranjang belanja"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'success' && createdOrder ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0b1933]">
                Pesanan Berhasil Dibuat
              </h3>
              <p className="text-sm text-slate-600">
                Nomor Pesanan:{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {createdOrder.orderId}
                </span>
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs text-slate-700 space-y-1.5">
                <p>
                  <strong>Penerima:</strong> {createdOrder.namaPenerima}
                </p>
                <p>
                  <strong>Alamat:</strong> {createdOrder.alamatPengiriman}, {createdOrder.kota}{' '}
                  {createdOrder.kodePos}
                </p>
                <p>
                  <strong>Total Pembayaran:</strong>{' '}
                  <span className="font-mono font-semibold text-[#0b1933]">
                    {formatRupiah(createdOrder.totalHarga)}
                  </span>
                </p>
                <p>
                  <strong>Status:</strong> Menunggu Konfirmasi (Pending)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOrderCreated();
                }}
                className="w-full py-3 rounded-lg bg-[#0b1933] hover:bg-[#13274d] text-white text-sm font-semibold transition-colors"
              >
                Lihat Riwayat Pesanan Saya
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-slate-300 mb-3" aria-hidden="true" />
              <p className="font-display text-base font-bold text-slate-900 mb-1">
                Keranjang Anda Masih Kosong
              </p>
              <p className="text-sm text-slate-500 mb-6">
                Pilih jersey favorit Anda dari katalog untuk mulai berbelanja.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-lg bg-[#0b1933] text-white text-sm font-semibold hover:bg-[#13274d]"
              >
                Jelajahi Katalog
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.jerseyId}-${item.ukuran}`}
                  className="flex gap-4 pb-4 border-b border-slate-200"
                >
                  <div className="w-20 h-20 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                    <JerseyImage
                      src={item.gambarUrl}
                      alt={item.namaJersey}
                      club={item.klub}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {item.namaJersey}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.klub} · Ukuran {item.ukuran}
                    </p>
                    <p className="font-mono text-sm font-semibold text-[#0b1933] tabular-nums mt-1">
                      {formatRupiah(item.hargaSatuan * item.jumlah)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="inline-flex items-center border border-slate-300 rounded-md">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${item.namaJersey}`}
                          onClick={() =>
                            updateQuantity(item.jerseyId, item.ukuran, item.jumlah - 1)
                          }
                          className="p-1 text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 font-mono text-xs font-semibold tabular-nums">
                          {item.jumlah}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${item.namaJersey}`}
                          disabled={item.jumlah >= item.stokMaks}
                          onClick={() =>
                            updateQuantity(item.jerseyId, item.ukuran, item.jumlah + 1)
                          }
                          className="p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Hapus ${item.namaJersey} ukuran ${item.ukuran}`}
                        onClick={() => removeFromCart(item.jerseyId, item.ukuran)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form
              id="checkout-form"
              onSubmit={(e) => void handleCheckoutSubmit(e)}
              className="space-y-4"
            >
              {!firebaseUser && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                  <p className="font-semibold">
                    Silakan masuk terlebih dahulu untuk menyimpan pesanan ke akun Anda.
                  </p>
                  <button
                    type="button"
                    onClick={onRequireAuth}
                    className="px-3.5 py-1.5 rounded-md bg-[#0b1933] text-white font-semibold"
                  >
                    Masuk / Daftar Akun
                  </button>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
                >
                  {submitError}
                </div>
              )}

              <div>
                <label
                  htmlFor="co-nama"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nama Penerima
                </label>
                <input
                  id="co-nama"
                  type="text"
                  value={form.namaPenerima}
                  onChange={(e) => setForm({ ...form, namaPenerima: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                />
                {errors.namaPenerima && (
                  <p className="text-xs text-rose-600 mt-1">{errors.namaPenerima}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-telp"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nomor Telepon / WhatsApp
                </label>
                <input
                  id="co-telp"
                  type="tel"
                  value={form.nomorTelepon}
                  onChange={(e) => setForm({ ...form, nomorTelepon: e.target.value })}
                  placeholder="0812xxxxxxxx"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                />
                {errors.nomorTelepon && (
                  <p className="text-xs text-rose-600 mt-1">{errors.nomorTelepon}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="co-alamat"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Alamat Lengkap Pengiriman
                </label>
                <textarea
                  id="co-alamat"
                  rows={3}
                  value={form.alamatPengiriman}
                  onChange={(e) => setForm({ ...form, alamatPengiriman: e.target.value })}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                />
                {errors.alamatPengiriman && (
                  <p className="text-xs text-rose-600 mt-1">{errors.alamatPengiriman}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="co-kota"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kota / Kabupaten
                  </label>
                  <input
                    id="co-kota"
                    type="text"
                    value={form.kota}
                    onChange={(e) => setForm({ ...form, kota: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                  />
                  {errors.kota && <p className="text-xs text-rose-600 mt-1">{errors.kota}</p>}
                </div>

                <div>
                  <label
                    htmlFor="co-kodepos"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kode Pos
                  </label>
                  <input
                    id="co-kodepos"
                    type="text"
                    value={form.kodePos}
                    onChange={(e) => setForm({ ...form, kodePos: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                  />
                  {errors.kodePos && (
                    <p className="text-xs text-rose-600 mt-1">{errors.kodePos}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="co-catatan"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Catatan Pesanan (Opsional)
                </label>
                <input
                  id="co-catatan"
                  type="text"
                  value={form.catatan}
                  onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                  placeholder="Contoh: Bungkus rapi untuk hadiah"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {items.length > 0 && step !== 'success' && (
          <div className="border-t border-slate-200 p-6 bg-slate-50 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({totalItem} item)</span>
                <span className="font-mono tabular-nums font-medium">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Ongkos Kirim</span>
                <span className="font-mono tabular-nums font-medium">
                  {ongkosKirim === 0 ? 'Gratis' : formatRupiah(ongkosKirim)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0b1933] pt-2 border-t border-slate-200">
                <span>Total Pembayaran</span>
                <span className="font-mono tabular-nums">{formatRupiah(totalAkhir)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => {
                  if (!firebaseUser) {
                    onRequireAuth();
                  } else {
                    setStep('checkout');
                  }
                }}
                className="w-full py-3.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm transition-colors"
              >
                {firebaseUser ? 'Lanjut ke Checkout' : 'Masuk untuk Checkout'}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting || !firebaseUser}
                className="w-full py-3.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Buat Pesanan Sekarang
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
