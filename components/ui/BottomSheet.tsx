'use client';

import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { Dialog } from './Dialog';

type BottomSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Buttons at the bottom, always visible. */
  actions?: ReactNode;
};

/** Mobile panel that slides from the bottom: filters, period, choice of a value. */
export function BottomSheet({ isOpen, onClose, title, children, actions }: BottomSheetProps) {
  const id = useId();
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={id}
      className="bottom-sheet mx-0 mb-0 mt-auto w-full max-w-none rounded-t-16 bg-white text-ink backdrop:bg-overlay-sheet/50 open:animate-[sheetIn_250ms_ease-out]"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex shrink-0 items-center pb-2.5 pl-5 pr-2 pt-4">
          <h2 id={id} className="grow text-17 font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label={TEXT.close}
            onClick={onClose}
            className="flex size-11 items-center justify-center rounded-8 -outline-offset-2"
          >
            <Icon name="close" size={20} stroke={1.35} />
          </button>
        </div>
        <div className="flex min-h-0 flex-col gap-3.5 overflow-y-auto px-5 pb-4">{children}</div>
        {actions && (
          <div className="flex shrink-0 gap-2.5 border-t border-line px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-3 [&>*]:flex-1">
            {actions}
          </div>
        )}
      </div>
    </Dialog>
  );
}
