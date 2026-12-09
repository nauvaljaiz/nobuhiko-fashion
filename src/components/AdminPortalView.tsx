import React, { useState } from 'react';
import { ArrowLeft, Lock, LogIn, LogOut, ShieldAlert } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminDashboardView } from './AdminDashboardView';
import { SakuraBlossomIcon } from './SakuraOrnaments';

export function AdminPortalView() {
  const {
    authReady,
    firebaseUser,
    isOwnerAdmin,
    signInAdminWithGoogle,
    signOutUser,
    exitAdminPortal,
  } = useStore();

  const [loading, setLoading] = useState(false);
  const [deniedNotice, setDeniedNotice] = useState(false);

  const handleOwnerLogin = async () => {
    setLoading(true);
    setDeniedNotice(false);
    try {
      const outcome = await signInAdminWithGoogle();
      if (outcome === 'denied') {
        setDeniedNotice(true);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FFFBF9] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <SakuraBlossomIcon className="w-7 h-7 text-[#D86B86] mx-auto" />
          <p className="text-sm text-[#6E5D63]">Memeriksa akses pemilik toko...</p>
        </div>
      </div>
    );
  }

  // Strictly render Admin Dashboard ONLY for the verified store owner
  if (firebaseUser && isOwnerAdmin) {
    return (
      <div className="min-h-screen bg-[#FFFBF9] text-[#2D2226] flex flex-col">
        <header className="sticky top-0 z-40 bg-[#FFFBF9]/95 backdrop-blur-md border-b border-[#EFE0E4]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
            <div className="inline-flex items-center gap-2 font-display text-lg font-semibold text-[#2D2226] whitespace-nowrap">
              <SakuraBlossomIcon className="w-5 h-5 text-[#D86B86]" />
              <span>Koharu Atelier · Ruang Pemilik</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={exitAdminPortal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#6E5D63] hover:text-[#2D2226] transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Lihat Toko</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  exitAdminPortal();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2D2226] hover:bg-[#A63F5B] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <AdminDashboardView />
        </main>
      </div>
    );
  }

  // Dedicated, separate Admin Login / Access Denied Gate
  const isLoggedInAsCustomer = Boolean(firebaseUser && !isOwnerAdmin);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDF2F4]/70 to-[#FFFBF9] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-[#EFE0E4] rounded-2xl p-8 space-y-6">
        <div className="text-center space-y-3">
          <div
            className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
              isLoggedInAsCustomer || deniedNotice
                ? 'bg-[#FDF2F4] text-[#A63F5B]'
                : 'bg-[#FDF2F4] text-[#D86B86]'
            }`}
          >
            {isLoggedInAsCustomer || deniedNotice ? (
              <ShieldAlert className="w-6 h-6" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
          </div>

          <p className="text-xs font-medium text-[#A63F5B]">Akses Privat Pemilik Toko</p>
          <h1 className="font-display text-2xl font-semibold text-[#2D2226]">
            {isLoggedInAsCustomer ? 'Akses Khusus Pemilik' : 'Masuk Pengelola Koharu'}
          </h1>

          {isLoggedInAsCustomer ? (
            <p className="text-sm text-[#6E5D63] leading-relaxed">
              Akun <strong className="text-[#2D2226]">{firebaseUser?.email}</strong> terdaftar
              sebagai akun pelanggan. Halaman pengelola hanya dapat dibuka oleh akun pemilik toko.
            </p>
          ) : (
            <p className="text-sm text-[#6E5D63] leading-relaxed">
              Halaman ini terpisah dari area pelanggan dan hanya dapat diakses oleh pemilik resmi
              Koharu Atelier.
            </p>
          )}
        </div>

        {deniedNotice && !isLoggedInAsCustomer && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#FDF2F4] border border-[#D86B86] text-xs text-[#A63F5B] text-center"
          >
            Akun yang dipilih bukan akun pemilik toko.
          </div>
        )}

        <div className="space-y-3">
          {isLoggedInAsCustomer ? (
            <>
              <button
                type="button"
                onClick={exitAdminPortal}
                className="w-full py-3 px-5 text-sm font-medium text-white bg-[#A63F5B] hover:bg-[#8E334C] rounded-xl transition-colors cursor-pointer"
              >
                Kembali ke Halaman Belanja
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  await handleOwnerLogin();
                }}
                className="w-full py-3 px-5 text-sm font-medium text-[#2D2226] bg-white border border-[#EFE0E4] hover:bg-[#FDF2F4] rounded-xl transition-colors cursor-pointer"
              >
                Ganti ke Akun Pemilik
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleOwnerLogin()}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium text-white bg-[#2D2226] hover:bg-[#A63F5B] disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{loading ? 'Memeriksa Akun...' : 'Masuk sebagai Pemilik Toko'}</span>
              </button>
              <button
                type="button"
                onClick={exitAdminPortal}
                className="w-full py-2.5 px-4 text-xs font-medium text-[#6E5D63] hover:text-[#2D2226] transition-colors cursor-pointer"
              >
                Kembali ke Etalase Toko
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
