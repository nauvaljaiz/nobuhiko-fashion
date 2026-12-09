import React, { useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { SakuraBlossomIcon } from './SakuraOrnaments';

export function Footer() {
  const { setActiveView, setIsChatOpen, openHiddenAdminPortal, firebaseUser } = useStore();
  const tapCounterRef = useRef<{ count: number; lastTap: number }>({ count: 0, lastTap: 0 });

  const navigate = (view: 'store' | 'catalog' | 'shipping' | 'orders' | 'profile') => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Discreet owner-only shortcut (triple-tap copyright) in addition to /#atelier-admin URL
  const handleOwnerShortcut = () => {
    const now = Date.now();
    if (now - tapCounterRef.current.lastTap > 1400) {
      tapCounterRef.current = { count: 1, lastTap: now };
      return;
    }
    tapCounterRef.current = {
      count: tapCounterRef.current.count + 1,
      lastTap: now,
    };
    if (tapCounterRef.current.count >= 3) {
      tapCounterRef.current = { count: 0, lastTap: 0 };
      openHiddenAdminPortal();
    }
  };

  return (
    <footer className="border-t border-[#EFE0E4] bg-[#FDF2F4]/45 mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-display text-lg font-semibold text-[#2D2226]">
            <SakuraBlossomIcon className="w-4 h-4 text-[#D86B86]" />
            <span>Koharu Atelier</span>
          </div>
          <p className="text-xs text-[#6E5D63]">
            Busana lokal minimalis bernuansa pastel sakura · Dago, Bandung, Indonesia.
          </p>
        </div>

        <nav aria-label="Tautan footer" className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#6E5D63]">
          <button
            type="button"
            onClick={() => navigate('store')}
            className="hover:text-[#A63F5B] transition-colors cursor-pointer"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => navigate('catalog')}
            className="hover:text-[#A63F5B] transition-colors cursor-pointer"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => navigate('shipping')}
            className="hover:text-[#A63F5B] transition-colors cursor-pointer"
          >
            Cek Ongkir
          </button>
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="hover:text-[#A63F5B] transition-colors cursor-pointer"
          >
            Lacak Pesanan
          </button>
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="hover:text-[#A63F5B] transition-colors cursor-pointer"
          >
            {firebaseUser ? 'Profil Saya' : 'Masuk / Daftar'}
          </button>
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="hover:text-[#A63F5B] transition-colors cursor-pointer"
          >
            Chat Penjual
          </button>
        </nav>

        <p
          onClick={handleOwnerShortcut}
          className="text-xs text-[#9A888E] select-none"
        >
          © 2026 Koharu Atelier
        </p>
      </div>
    </footer>
  );
}
