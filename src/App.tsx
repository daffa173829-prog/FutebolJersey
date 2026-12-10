import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroSection } from './components/HeroSection';
import { ActivePage, Navbar } from './components/Navbar';
import { OrdersPage } from './components/OrdersPage';
import { ProductDetailView } from './components/ProductDetailView';
import { ProfilePage } from './components/ProfilePage';
import { SetupGuideModal } from './components/SetupGuideModal';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SEED_JERSEYS } from './data/seedJerseys';
import { fetchJerseysFromFirestore } from './services/jerseyService';
import { Jersey, JerseyCategory, JerseySize } from './types';
import { filterJerseys } from './utils/formatters';

function StorefrontApp() {
  const [activePage, setActivePage] = useState<ActivePage>('store');
  const [selectedJersey, setSelectedJersey] = useState<Jersey | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [setupGuideOpen, setSetupGuideOpen] = useState(false);

  const [firestoreJerseys, setFirestoreJerseys] = useState<Jersey[]>([]);
  const [loadingJerseys, setLoadingJerseys] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedClub, setSelectedClub] = useState('Semua');
  const [selectedCategory, setSelectedCategory] = useState<JerseyCategory | 'Semua'>('Semua');
  const [selectedSize, setSelectedSize] = useState<JerseySize | 'Semua'>('Semua');

  const refreshJerseys = useCallback(async () => {
    setLoadingJerseys(true);
    try {
      const data = await fetchJerseysFromFirestore();
      setFirestoreJerseys(data);
    } catch (error) {
      console.error('Gagal mengambil katalog jersey:', error);
    } finally {
      setLoadingJerseys(false);
    }
  }, []);

  useEffect(() => {
    void refreshJerseys();
  }, [refreshJerseys]);

  const fallbackJerseys: Jersey[] = useMemo(
    () =>
      SEED_JERSEYS.map((item) => ({
        ...item,
        createdBy: 'seed',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      })),
    [],
  );

  const isDemoFallback = !loadingJerseys && firestoreJerseys.length === 0;
  const activeJerseys = firestoreJerseys.length > 0 ? firestoreJerseys : fallbackJerseys;

  const clubs = useMemo(
    () => Array.from(new Set(activeJerseys.map((j) => j.klub))).sort(),
    [activeJerseys],
  );

  const filteredJerseys = useMemo(
    () =>
      filterJerseys(activeJerseys, {
        search,
        klub: selectedClub,
        kategori: selectedCategory,
        ukuran: selectedSize,
      }),
    [activeJerseys, search, selectedClub, selectedCategory, selectedSize],
  );

  const handleResetFilters = () => {
    setSearch('');
    setSelectedClub('Semua');
    setSelectedCategory('Semua');
    setSelectedSize('Semua');
  };

  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    setSelectedJersey(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('katalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenSetupGuide={() => setSetupGuideOpen(true)}
      />

      <div className="flex-1">
        {activePage === 'admin' ? (
          <AdminDashboard
            firestoreJerseys={firestoreJerseys}
            onRefreshJerseys={refreshJerseys}
            onBackToStore={() => handleNavigate('store')}
          />
        ) : activePage === 'orders' ? (
          <OrdersPage onBackToStore={() => handleNavigate('store')} />
        ) : activePage === 'profile' ? (
          <ProfilePage onBackToStore={() => handleNavigate('store')} />
        ) : selectedJersey ? (
          <ProductDetailView
            jersey={selectedJersey}
            onBack={() => setSelectedJersey(null)}
          />
        ) : (
          <main>
            <HeroSection onExploreCatalog={scrollToCatalog} />
            <CatalogSection
              jerseys={filteredJerseys}
              loading={loadingJerseys}
              isDemoData={isDemoFallback}
              search={search}
              onSearchChange={setSearch}
              selectedClub={selectedClub}
              onClubChange={setSelectedClub}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedSize={selectedSize}
              onSizeChange={setSelectedSize}
              clubs={clubs}
              onResetFilters={handleResetFilters}
              onSelectJersey={(jersey) => {
                setSelectedJersey(jersey);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Storefront Craftsmanship & Guarantee Band */}
            <section className="bg-slate-50 border-t border-slate-200 py-12 lg:py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0b1933] mb-1.5">
                    01. Material Standar Pertandingan
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Kain mikro rajut ringan dengan ventilasi sirkulasi udara cepat untuk kenyamanan
                    di lapangan maupun penggunaan harian.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0b1933] mb-1.5">
                    02. Ukuran Lengkap S hingga XXL
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Setiap koleksi tersedia dalam potongan presisi dari S sampai XXL lengkap
                    dengan pengecekan stok langsung.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0b1933] mb-1.5">
                    03. Pelacakan Status Transparan
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Pantau perkembangan pesanan Anda mulai dari Pending, Processing, Shipped, hingga
                    Completed langsung di halaman Riwayat Pesanan.
                  </p>
                </div>
              </div>
            </section>
          </main>
        )}
      </div>

      <footer className="bg-[#071124] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>
            <strong className="text-white font-display">FutebolJersey</strong> · Toko Jersey Sepak
            Bola Indonesia
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('store')}
              className="hover:text-white transition-colors"
            >
              Katalog
            </button>
            <button
              type="button"
              onClick={() => setSetupGuideOpen(true)}
              className="hover:text-yellow-300 transition-colors"
            >
              Panduan Firebase & Admin
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        onRequireAuth={() => setAuthModalOpen(true)}
        onOrderCreated={() => handleNavigate('orders')}
      />
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <SetupGuideModal isOpen={setupGuideOpen} onClose={() => setSetupGuideOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <StorefrontApp />
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
