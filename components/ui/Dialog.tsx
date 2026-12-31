'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type DialogProps = {
  isOpen: boolean;
  onClose: () => void;
  /** id of the heading inside, or a plain label. */
  labelledBy?: string;
  label?: string;
  className?: string;
  children: ReactNode;
};

/** The last action was a key, not a mouse or a finger. */
let isKeyboard = false;
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', () => void (isKeyboard = true), true);
  window.addEventListener('pointerdown', () => void (isKeyboard = false), true);
}

/** Base for windows, the bottom panel and the mobile menu: Escape, click outside, focus return. */
export function Dialog({ isOpen, onClose, labelledBy, label, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      // Safari shows the focus frame on the first button even after a click: then focus goes to the window itself
      if (!isKeyboard && !document.activeElement?.matches('input, textarea')) dialog.focus();
      // The window can name the button that takes focus from the keyboard, or it is the first one
      if (isKeyboard) dialog.querySelector<HTMLElement>('[data-first-focus]')?.focus();
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={labelledBy}
      aria-label={label}
      onClose={(event) => {
        // The event comes late: by then the window may be open again.
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn('dialog outline-none', className)}
    >
      {isOpen && children}
    </dialog>
  );
}
