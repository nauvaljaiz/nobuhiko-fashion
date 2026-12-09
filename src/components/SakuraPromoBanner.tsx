import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Copy, ShoppingBag, Ticket, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatRupiah } from '../utils/cartAndOrder';
import { SAKURA_VOUCHERS } from '../utils/vouchers';
import { SakuraBlossomIcon } from './SakuraOrnaments';

export function SakuraPromoBanner() {
  const {
    claimedVouchers,
    activeVoucherCode,
    claimVoucher,
    setActiveVoucherCode,
    setIsCartOpen,
  } = useStore();

  const [dismissed, setDismissed] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (dismissed) {
    return null;
  }

  const handleCopyCode = async (code: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Ignore clipboard denial in restricted iframe contexts
    }
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2000);
  };

  return (
    <div aria-label="Promosi spesial musim Sakura" className="w-full">
      {/* Slim Interactive Top Promo Strip */}
      <div className="bg-[#2D2226] text-white border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <SakuraBlossomIcon className="w-4 h-4 text-[#F2B6C6] shrink-0" />
            <p className="text-xs sm:text-[13px] text-white/95 truncate sm:whitespace-normal leading-snug">
              <span className="font-semibold text-[#F7CFD9]">Promo Sakura</span>
              <span className="sm:hidden text-white/95 font-medium"> 20%</span>
              <span className="hidden sm:inline">
                <span className="mx-2 text-white/40" aria-hidden="true">
                  ·
                </span>
                <span className="text-white/90">
                  Hemat hingga <strong className="font-semibold text-white">20%</strong> dengan kode{' '}
                </span>
                <button
                  type="button"
                  onClick={() => claimVoucher('SAKURA10')}
                  aria-label="Klaim cepat kode voucher SAKURA10"
                  className="font-mono text-xs font-semibold text-[#F7CFD9] underline decoration-white/35 underline-offset-4 hover:text-white cursor-pointer"
                >
                  SAKURA10
                </button>
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTrayOpen((prev) => !prev)}
              aria-expanded={trayOpen}
              aria-controls="sakura-voucher-tray"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] text-xs font-semibold text-[#2D2226] bg-[#F7CFD9] hover:bg-white rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CFD9]"
            >
              <Ticket className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {claimedVouchers.length > 0
                  ? `Voucher (${claimedVouchers.length})`
                  : 'Klaim Voucher'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  trayOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Tutup banner promosi musim Sakura"
              className="inline-flex items-center justify-center w-8 h-8 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Interactive Sakura Voucher Claim Tray */}
      <AnimatePresence initial={false}>
        {trayOpen && (
          <motion.section
            id="sakura-voucher-tray"
            aria-label="Daftar kode voucher diskon musim Sakura"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FDF2F4] border-b border-[#EFE0E4]"
          >
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#A63F5B]">
                    Edisi Musim Semi · Koharu Atelier
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#2D2226] tracking-tight">
                    Klaim Voucher Diskon Musim Sakura
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6E5D63]">
                    Voucher yang Anda klaim otomatis terpasang di keranjang dan halaman pembayaran.
                  </p>
                </div>

                {claimedVouchers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-semibold text-[#A63F5B] bg-white border border-[#E8CFD6] hover:bg-[#FFFBF9] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Gunakan di Keranjang</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SAKURA_VOUCHERS.map((voucher) => {
                  const isClaimed = claimedVouchers.includes(voucher.code);
                  const isActive = activeVoucherCode === voucher.code;
                  const isCopied = copiedCode === voucher.code;

                  return (
                    <article
                      key={voucher.code}
                      className={`bg-white rounded-2xl p-5 border flex flex-col justify-between gap-4 transition-colors ${
                        isActive
                          ? 'border-[#A63F5B]'
                          : 'border-[#EFE0E4] hover:border-[#D86B86]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-medium text-[#A63F5B]">
                            {voucher.seasonTag}
                          </span>
                          <span className="font-display text-2xl leading-none font-semibold text-[#A63F5B] tabular-nums">
                            {voucher.percent}%
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-base font-semibold text-[#2D2226]">
                            {voucher.title}
                          </h3>
                          <p className="text-xs text-[#6E5D63] mt-1 leading-relaxed">
                            {voucher.description}
                          </p>
                        </div>

                        <p className="text-[11px] text-[#8E7B82] tabular-nums">
                          Min. belanja {formatRupiah(voucher.minSubtotal)} ·{' '}
                          {voucher.validUntilLabel}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-dashed border-[#E8CFD6] flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono text-xs font-semibold text-[#2D2226] tracking-wider">
                            {voucher.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyCode(voucher.code)}
                            aria-label={`Salin kode voucher ${voucher.code}`}
                            className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] text-[11px] font-medium text-[#6E5D63] hover:text-[#A63F5B] hover:bg-[#FDF2F4] rounded-md transition-colors cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3 text-[#3E6B53]" aria-hidden="true" />
                                <span className="text-[#3E6B53]">Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" aria-hidden="true" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </div>

                        {isClaimed ? (
                          <button
                            type="button"
                            onClick={() => setActiveVoucherCode(voucher.code)}
                            aria-label={
                              isActive
                                ? `Voucher ${voucher.code} sedang aktif`
                                : `Aktifkan voucher ${voucher.code}`
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isActive
                                ? 'bg-[#EFF6F1] text-[#2F5B44] border border-[#C6DEC9]'
                                : 'bg-[#FDF2F4] text-[#A63F5B] hover:bg-[#F8E5EA]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{isActive ? 'Aktif' : 'Pakai'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => claimVoucher(voucher.code)}
                            aria-label={`Klaim voucher ${voucher.code}`}
                            className="inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#A63F5B] hover:bg-[#8E334C] active:scale-[0.98] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Klaim Voucher
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
