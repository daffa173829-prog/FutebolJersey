import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  onExploreCatalog: () => void;
}

export function HeroSection({ onExploreCatalog }: HeroSectionProps) {
  return (
    <section className="bg-[#0b1933] text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium tracking-wider text-yellow-400 mb-3">
            Koleksi Musim 2025/2026 · Pengiriman Seluruh Indonesia
          </p>
          <h1
            className="font-display font-bold text-white leading-[1.1] tracking-tight mb-5"
            style={{
              fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
              textWrap: 'balance',
            }}
          >
            Jersey Sepak Bola Autentik untuk Setiap Laga
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
            Temukan jersey Home, Away, dan Third dari klub papan atas Eropa hingga Tim Nasional.
            Material teknis ringan, ukuran lengkap S sampai XXL, dan gratis ongkos kirim untuk
            pembelian di atas Rp 1.000.000.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
            >
              Jelajahi Katalog Jersey
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-64 sm:h-80 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-white/10 bg-[#071124]">
            <img
              src="/src/assets/images/hero_stadium_jersey_1796738092371.jpg"
              alt="Jersey sepak bola edisi matchday berwarna biru navy dan emas di terowongan stadion"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
