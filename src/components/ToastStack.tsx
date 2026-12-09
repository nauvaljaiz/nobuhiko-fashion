import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastStack() {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-auto rounded-2xl p-4 shadow-lg border flex items-start gap-3 ${
              toast.kind === 'whatsapp'
                ? 'bg-[#E9F0EB] border-[#C3DBC7] text-[#2D2226]'
                : 'bg-white border-[#EFE0E4] text-[#2D2226]'
            }`}
          >
            {toast.kind === 'whatsapp' ? (
              <MessageCircle className="w-4 h-4 text-[#3E6B53] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#A63F5B] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#2D2226]">{toast.title}</p>
              <p className="text-xs text-[#6E5D63] mt-0.5 leading-relaxed">{toast.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="p-1 text-[#6E5D63] hover:text-[#2D2226] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
