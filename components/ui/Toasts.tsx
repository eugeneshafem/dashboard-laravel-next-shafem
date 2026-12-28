'use client';

import { createContext, use, useState, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';

type Toast = { id: number; text: string; tone: 'success' | 'error'; note?: string };
/** note is the second line in a lighter weight. */
type ShowToast = (text: string, options?: { tone?: Toast['tone']; note?: string }) => void;

const ToastContext = createContext<ShowToast>(() => {});

/** const showToast = useToast(); showToast('ТТН скопійовано'); */
export const useToast = () => use(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const hide = (id: number) => setToasts((prev) => prev.filter((toast) => toast.id !== id));

  const show: ShowToast = (text, { tone = 'success', note } = {}) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, tone, note }]);
    window.setTimeout(() => hide(id), SETTINGS.toastDuration);
  };

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="toasts pointer-events-none fixed right-6 top-[162px] z-300 flex w-[360px] flex-col gap-2 max-lg:inset-x-4 max-lg:top-[76px] max-lg:w-auto"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex animate-[toastIn_300ms] items-center gap-3 rounded-10 py-3.5 pl-4 pr-3.5 text-white shadow-toast',
              toast.tone === 'success' ? 'bg-accent' : 'bg-danger',
            )}
          >
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-white/[0.18]">
              <Icon name={toast.tone === 'success' ? 'checkToast' : 'close'} size={17} stroke={1.84} />
            </span>
            <p className="min-w-0 grow text-13.5 font-semibold leading-140 max-lg:text-14">
              {toast.text}
              {toast.note && <span className="block text-12 font-normal max-lg:text-13">{toast.note}</span>}
            </p>
            <button type="button" aria-label={TEXT.close} onClick={() => hide(toast.id)} className="-m-3 p-3">
              <Icon name="close" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
