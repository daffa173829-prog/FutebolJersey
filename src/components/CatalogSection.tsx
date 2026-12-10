import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  JERSEY_CATEGORIES,
  JERSEY_SIZES,
  Jersey,
  JerseyCategory,
  JerseySize,
} from '../types';
import { formatRupiah } from '../utils/formatters';
import { JerseyImage } from './JerseyImage';

interface CatalogSectionProps {
  jerseys: Jersey[];
  loading: boolean;
  isDemoData: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  selectedClub: string;
  onClubChange: (val: string) => void;
  selectedCategory: JerseyCategory | 'Semua';
  onCategoryChange: (val: JerseyCategory | 'Semua') => void;
  selectedSize: JerseySize | 'Semua';
  onSizeChange: (val: JerseySize | 'Semua') => void;
  clubs: string[];
  onResetFilters: () => void;
  onSelectJersey: (jersey: Jersey) => void;
}

export function CatalogSection({
  jerseys,
  loading,
  isDemoData,
  search,
  onSearchChange,
  selectedClub,
  onClubChange,
  selectedCategory,
  onCategoryChange,
  selectedSize,
  onSizeChange,
  clubs,
  onResetFilters,
  onSelectJersey,
}: CatalogSectionProps) {
  const hasActiveFilter =
    search.trim().length > 0 ||
    selectedClub !== 'Semua' ||
    selectedCategory !== 'Semua' ||
    selectedSize !== 'Semua';

  return (
    <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0b1933] tracking-tight">
            Katalog Jersey Resmi
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Menampilkan {jerseys.length} jersey tersedia
            {isDemoData ? ' · Katalog contoh siap pakai' : ''}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari jersey berdasarkan nama atau klub"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama jersey atau klub..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Kategori
          </span>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['Semua', ...JERSEY_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#0b1933] text-white'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Club Filter Select */}
          <div className="flex items-center gap-2">
            <label htmlFor="filter-klub" className="text-xs font-semibold text-slate-600">
              Klub
            </label>
            <select
              id="filter-klub"
              value={selectedClub}
              onChange={(e) => onClubChange(e.target.value)}
              className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0b1933]"
            >
              <option value="Semua">Semua Klub</option>
              {clubs.map((club) => (
                <option key={club} value={club}>
                  {club}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 mr-1">Ukuran</span>
          <div className="inline-flex flex-wrap items-center gap-1">
            {(['Semua', ...JERSEY_SIZES] as const).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onSizeChange(size)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 transition-colors ${
                  selectedSize === size
                    ? 'bg-yellow-400 border-yellow-400 text-slate-950'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="border border-slate-200 rounded-xl overflow-hidden bg-white animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-1/2 bg-slate-200 rounded" />
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-5 w-1/3 bg-slate-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : jerseys.length === 0 ? (
        <div className="border border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
          <h3 className="font-display text-lg font-bold text-[#0b1933] mb-2">
            Jersey Tidak Ditemukan
          </h3>
          <p className="text-sm text-slate-600 mb-6">
            Tidak ada produk yang sesuai dengan kata kunci atau filter yang Anda pilih.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#0b1933] text-white text-sm font-semibold hover:bg-[#13274d] transition-colors"
          >
            Tampilkan Semua Jersey
          </button>
        </div>
      ) : (
        <div
          data-testid="jersey-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {jerseys.map((jersey) => (
            <article
              key={jersey.id}
              className="group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
            >
              <button
                type="button"
                onClick={() => onSelectJersey(jersey)}
                aria-label={`Lihat detail ${jersey.namaJersey}`}
                className="aspect-[4/3] w-full bg-slate-100 overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[#0b1933]"
              >
                <JerseyImage
                  src={jersey.gambarUrl}
                  alt={jersey.namaJersey}
                  club={jersey.klub}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
                    <span className="font-medium text-slate-700">{jersey.klub}</span>
                    <span aria-hidden="true">·</span>
                    <span>{jersey.kategori}</span>
                    <span aria-hidden="true">·</span>
                    <span>{jersey.musim}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 leading-snug line-clamp-2">
                    <button
                      type="button"
                      onClick={() => onSelectJersey(jersey)}
                      className="text-left hover:text-[#0b1933] hover:underline focus-visible:outline-2 focus-visible:outline-[#0b1933]"
                    >
                      {jersey.namaJersey}
                    </button>
                  </h3>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-base font-semibold text-[#0b1933] tabular-nums">
                      {formatRupiah(jersey.harga)}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {jersey.stok > 0 ? `Stok: ${jersey.stok}` : 'Stok habis'} ·{' '}
                      {jersey.ukuranTersedia.join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectJersey(jersey)}
                    className="px-4 py-2 rounded-lg bg-[#0b1933] hover:bg-[#13274d] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    Lihat Detail
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
