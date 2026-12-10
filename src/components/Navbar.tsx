import { useState } from 'react';
import { Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export type ActivePage = 'store' | 'orders' | 'profile' | 'admin';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenAuth: () => void;
  onOpenSetupGuide: () => void;
}

export function Navbar({
  activePage,
  onNavigate,
  onOpenAuth,
  onOpenSetupGuide,
}: NavbarProps) {
  const { firebaseUser, profile, isAdmin, logout } = useAuth();
  const { totalItem, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: ActivePage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors ${
      isActive
        ? 'text-yellow-300 border-yellow-400'
        : 'text-slate-200 border-transparent hover:text-white hover:border-slate-400'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#0b1933] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('store')}
          className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-yellow-400 rounded"
        >
          Futebol<span className="text-yellow-400">Jersey</span>
        </button>

        {/* Zone 2: 4–5 Clean Single-Line Nav Links */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => handleNavClick('store')}
            className={navLinkClass(activePage === 'store')}
          >
            Katalog
          </button>
          {firebaseUser && (
            <button
              type="button"
              onClick={() => handleNavClick('orders')}
              className={navLinkClass(activePage === 'orders')}
            >
              Pesanan Saya
            </button>
          )}
          {firebaseUser && (
            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              className={navLinkClass(activePage === 'profile')}
            >
              Profil
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className={navLinkClass(activePage === 'admin')}
            >
              Dashboard Admin
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSetupGuide}
            className="text-sm font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 pb-1 border-b-2 border-transparent hover:border-slate-400 transition-colors"
          >
            Panduan Setup
          </button>
        </nav>

        {/* Zone 3: Primary Action & Account Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Buka keranjang belanja, ${totalItem} item`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <ShoppingBag className="w-4 h-4 text-yellow-400" aria-hidden="true" />
            <span className="hidden sm:inline">Keranjang</span>
            <span className="font-mono text-xs tabular-nums font-semibold text-yellow-300">
              ({totalItem})
            </span>
          </button>

          {firebaseUser ? (
            <div className="hidden md:flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-white whitespace-nowrap shrink-0 max-w-[160px] truncate"
                title={profile?.namaLengkap || firebaseUser.email || 'Akun'}
              >
                <UserIcon className="w-4 h-4 text-yellow-400 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {profile?.namaLengkap || firebaseUser.displayName || 'Akun'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="px-3.5 py-2 rounded-lg border border-white/20 text-xs font-semibold text-slate-200 hover:text-white hover:border-white/40 whitespace-nowrap shrink-0 transition-colors"
              >
                Keluar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Masuk
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#071124] px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNavClick('store')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10"
          >
            Katalog Jersey
          </button>
          {firebaseUser && (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('orders')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10"
              >
                Pesanan Saya
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10"
              >
                Profil Saya
              </button>
            </>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-yellow-300 hover:bg-white/10"
            >
              Dashboard Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenSetupGuide();
            }}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/10"
          >
            Panduan Setup Firebase & Admin
          </button>
          {firebaseUser && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                void logout();
              }}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-rose-300 hover:bg-white/10"
            >
              Keluar
            </button>
          )}
        </div>
      )}
    </header>
  );
}
