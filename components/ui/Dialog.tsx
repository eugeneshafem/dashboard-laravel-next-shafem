'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type DialogProps = {
  isOpen: boolean;
  onClose: () => void;
  /** id of the heading inside, or a plain label. */
  labelledBy?: string;
  label?: string;
  /** Opened by a tap: focus goes to the window, so its first button has no focus frame. */
  hasQuietFocus?: boolean;
  className?: string;
  children: ReactNode;
};

/** Base for windows, the bottom panel and the mobile menu: Escape, click outside, focus return. */
export function Dialog({
  isOpen,
  onClose,
  labelledBy,
  label,
  hasQuietFocus = false,
  className,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      if (hasQuietFocus) dialog.focus();
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen, hasQuietFocus]);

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
