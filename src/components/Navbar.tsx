import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { ActiveView } from '../types/store';
import { SakuraBlossomIcon } from './SakuraOrnaments';

export function Navbar() {
  const { activeView, setActiveView, cart, setIsCartOpen, firebaseUser } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Public storefront navigation strictly contains customer routes only (no Admin entry)
  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'store', label: 'Beranda' },
    { id: 'catalog', label: 'Katalog' },
    { id: 'shipping', label: 'Cek Ongkir' },
    { id: 'orders', label: 'Pesanan' },
    { id: 'profile', label: firebaseUser ? 'Profil' : 'Masuk' },
  ];

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF9]/95 backdrop-blur-md border-b border-[#EFE0E4]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelectView('store')}
          className="inline-flex items-center gap-1.5 sm:gap-2 font-display text-lg sm:text-xl font-semibold tracking-tight text-[#2D2226] hover:text-[#A63F5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A63F5B]"
        >
          <SakuraBlossomIcon className="w-5 h-5 text-[#D86B86]" />
          <span>Koharu Atelier</span>
        </button>

        {/* Zone 2: 5 clean single-line public customer nav links */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-5 lg:gap-7">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A63F5B] ${
                  isActive
                    ? 'text-[#A63F5B]'
                    : 'text-[#6E5D63] hover:text-[#2D2226]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#A63F5B]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Cart) + mobile menu toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Buka keranjang belanja, ${totalItems} item`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#A63F5B] hover:bg-[#8E334C] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A63F5B]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Keranjang</span>
            <span className="font-mono text-xs tabular-nums" data-testid="cart-count">
              ({totalItems})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-[#2D2226] hover:bg-[#FDF2F4] rounded-xl transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[#EFE0E4] bg-[#FFFBF9] px-4 py-3 flex flex-col gap-1"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FDF2F4] text-[#A63F5B]'
                    : 'text-[#6E5D63] hover:bg-[#FDF2F4]/60 hover:text-[#2D2226]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
