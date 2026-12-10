import { useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { JERSEY_SIZES, Jersey, JerseySize } from '../types';
import { formatRupiah } from '../utils/formatters';
import { JerseyImage } from './JerseyImage';

interface ProductDetailViewProps {
  jersey: Jersey;
  onBack: () => void;
}

export function ProductDetailView({ jersey, onBack }: ProductDetailViewProps) {
  const { addToCart, setIsCartOpen } = useCart();
  const [selectedSize, setSelectedSize] = useState<JerseySize>(
    jersey.ukuranTersedia[0] ?? 'M',
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const outOfStock = jersey.stok <= 0;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addToCart(jersey, selectedSize, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2500);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-[#0b1933] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Kembali ke Katalog
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Sticky Studio Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
            <JerseyImage
              src={jersey.gambarUrl}
              alt={jersey.namaJersey}
              club={jersey.klub}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2">
              <span className="text-[#0b1933] font-semibold">{jersey.klub}</span>
              <span aria-hidden="true">·</span>
              <span>Edisi {jersey.kategori}</span>
              <span aria-hidden="true">·</span>
              <span>Musim {jersey.musim}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0b1933] tracking-tight">
              {jersey.namaJersey}
            </h1>
            <p className="font-mono text-2xl font-bold text-[#0b1933] tabular-nums mt-3">
              {formatRupiah(jersey.harga)}
            </p>
            <p className="text-xs font-medium text-slate-600 mt-1 tabular-nums">
              {outOfStock
                ? 'Stok saat ini habis'
                : `Tersedia ${jersey.stok} potong · Siap dikirim`}
            </p>
          </div>

          <div className="border-t border-b border-slate-200 py-5 space-y-5">
            {/* Size Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-semibold text-slate-900">
                  Pilih Ukuran: <span className="text-[#0b1933]">{selectedSize}</span>
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {JERSEY_SIZES.map((size) => {
                  const available = jersey.ukuranTersedia.includes(size);
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2.5 rounded-lg text-sm font-semibold border transition-colors ${
                        !available
                          ? 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed line-through'
                          : active
                            ? 'bg-[#0b1933] border-[#0b1933] text-white'
                            : 'bg-white border-slate-300 text-slate-800 hover:border-[#0b1933]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div>
              <span className="block text-sm font-semibold text-slate-900 mb-2.5">
                Jumlah
              </span>
              <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white">
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  disabled={quantity <= 1 || outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span
                  data-testid="pdp-quantity"
                  className="w-12 text-center font-mono text-sm font-semibold tabular-nums text-slate-900"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  disabled={quantity >= jersey.stok || outOfStock}
                  onClick={() => setQuantity((q) => Math.min(jersey.stok, q + 1))}
                  className="p-2.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Primary Action */}
          <div className="space-y-3">
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="w-full py-3.5 px-6 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Ditambahkan ke Keranjang
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  {outOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
                </>
              )}
            </button>

            {addedFeedback && (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="w-full py-2.5 px-4 rounded-lg border border-[#0b1933] text-[#0b1933] text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Buka Keranjang & Checkout
              </button>
            )}
          </div>

          {/* Shipping & Description */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#0b1933] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">Gratis Ongkos Kirim</strong> untuk total belanja
              minimal Rp 1.000.000. Pengiriman reguler Rp 25.000 ke seluruh kota di Indonesia.
            </div>
          </div>

          <div>
            <h2 className="font-display text-base font-bold text-[#0b1933] mb-2">
              Deskripsi Produk
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {jersey.deskripsi}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
