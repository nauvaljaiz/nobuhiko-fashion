import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  computeHorizontalScrollFade,
  type HorizontalScrollFadeState,
} from '../utils/scrollFade';
import { SakuraBlossomIcon } from './SakuraOrnaments';

const QUICK_PROMPTS = [
  'Boleh tanya panduan ukuran?',
  'Apakah stok warna sakura ready?',
  'Estimasi kirim ke luar Jawa berapa hari?',
];

export function LiveChatWidget() {
  const {
    activeView,
    firebaseUser,
    isChatOpen,
    setIsChatOpen,
    chatThreads,
    profile,
    sendChatMessage,
  } = useStore();
  const [inputText, setInputText] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const quickPromptsRef = useRef<HTMLDivElement>(null);
  const [promptFade, setPromptFade] = useState<HorizontalScrollFadeState>({
    canScroll: false,
    showLeft: false,
    showRight: false,
  });

  const userThread =
    chatThreads.find((t) => t.userId === profile.uid) || chatThreads[0];

  const updatePromptFades = useCallback(() => {
    const el = quickPromptsRef.current;
    if (!el) return;
    const next = computeHorizontalScrollFade(el.scrollLeft, el.clientWidth, el.scrollWidth);
    setPromptFade((prev) =>
      prev.canScroll === next.canScroll &&
      prev.showLeft === next.showLeft &&
      prev.showRight === next.showRight
        ? prev
        : next
    );
  }, []);

  useEffect(() => {
    if (isChatOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [isChatOpen, userThread?.messages.length]);

  useEffect(() => {
    if (!isChatOpen) return;
    const el = quickPromptsRef.current;
    if (!el) return;

    updatePromptFades();
    const rafId = window.requestAnimationFrame(updatePromptFades);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updatePromptFades);
      observer.observe(el);
    }
    window.addEventListener('resize', updatePromptFades);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', updatePromptFades);
    };
  }, [isChatOpen, updatePromptFades]);

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    e?.preventDefault();
    const message = (customText ?? inputText).trim();
    if (!message) return;
    await sendChatMessage(message, false, userThread?.id);
    if (!customText) setInputText('');
  };

  const isAuthShowcase = activeView === 'profile' && !firebaseUser;

  return (
    <>
      {/* Floating launcher button (hidden on login/sign-up screen to prevent bottom-right overlap) */}
      {!isChatOpen && !isAuthShowcase && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          aria-label="Buka Chat dengan Penjual"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-white bg-[#2D2226] hover:bg-[#A63F5B] rounded-2xl shadow-lg transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A63F5B]"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Chat Penjual</span>
        </button>
      )}

      <AnimatePresence>
        {isChatOpen && (
          <motion.section
            role="dialog"
            aria-label="Chat Pembeli dan Penjual"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[370px] bg-[#FFFBF9] border border-[#EFE0E4] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[540px]"
          >
            <div className="px-5 py-4 bg-[#FDF2F4] border-b border-[#EFE0E4] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#EFE0E4] flex items-center justify-center text-[#D86B86]">
                  <SakuraBlossomIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#2D2226]">
                    Hana · Koharu Atelier
                  </h2>
                  <p className="text-xs text-[#6E5D63]">Tanya Langsung ke Penjual</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Tutup Chat Penjual"
                className="p-2 rounded-xl text-[#6E5D63] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              ref={listRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[260px] max-h-[320px]"
            >
              {(userThread?.messages || []).map((msg) => {
                const isBuyer = msg.senderRole === 'buyer';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isBuyer ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[11px] text-[#9A888E] mb-1">{msg.senderName}</span>
                    <div
                      className={`max-w-[84%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isBuyer
                          ? 'bg-[#A63F5B] text-white'
                          : 'bg-white border border-[#EFE0E4] text-[#2D2226]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="relative bg-white border-t border-[#F4E6EA]">
              <div
                ref={quickPromptsRef}
                onScroll={updatePromptFades}
                data-testid="chat-quick-prompts"
                className="px-4 py-2.5 flex gap-1.5 overflow-x-auto scrollbar-thin-subtle"
              >
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void handleSend(undefined, prompt)}
                    className="px-2.5 py-1 text-[11px] text-[#6E5D63] bg-[#FDF2F4] hover:text-[#A63F5B] rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <div
                aria-hidden="true"
                data-testid="chat-quick-prompts-fade-left"
                data-visible={promptFade.showLeft ? 'true' : 'false'}
                className={`pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-white via-white/85 to-transparent transition-opacity duration-200 ${
                  promptFade.showLeft ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <div
                aria-hidden="true"
                data-testid="chat-quick-prompts-fade-right"
                data-visible={promptFade.showRight ? 'true' : 'false'}
                className={`pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-white via-white/85 to-transparent transition-opacity duration-200 ${
                  promptFade.showRight ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            <form
              onSubmit={(e) => void handleSend(e)}
              className="p-3 bg-white border-t border-[#EFE0E4] flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Tulis pertanyaan Anda..."
                aria-label="Tulis pesan untuk penjual"
                className="flex-1 px-3.5 py-2 text-sm bg-[#FFFBF9] border border-[#EFE0E4] rounded-xl focus:outline-none focus:border-[#A63F5B]"
              />
              <button
                type="submit"
                aria-label="Kirim pesan"
                className="p-2.5 bg-[#A63F5B] hover:bg-[#8E334C] text-white rounded-xl transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
