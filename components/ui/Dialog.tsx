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

/** Base for windows, the bottom panel and the mobile menu: Escape, click outside, focus return. */
export function Dialog({ isOpen, onClose, labelledBy, label, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn('dialog', className)}
    >
      {isOpen && children}
    </dialog>
  );
}
