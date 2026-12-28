'use client';

import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { Dialog } from './Dialog';

type BottomSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Buttons at the bottom, always visible. */
  actions?: ReactNode;
  /** On a computer it becomes a window in the middle of the page. */
  isWindow?: boolean;
  /** On a computer it becomes a small window with fields. */
  isForm?: boolean;
  className?: string;
};

/** Mobile panel that slides from the bottom: filters, period, choice of a value. */
export function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  actions,
  isWindow,
  isForm,
  className,
}: BottomSheetProps) {
  const id = useId();
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={id}
      className={cn(
        'bottom-sheet mx-0 mb-0 mt-auto w-full max-w-none rounded-t-16 bg-white text-ink backdrop:bg-overlay-sheet/50 open:animate-[sheetIn_250ms_ease-out]',
        isWindow &&
          'lg:mx-auto lg:mb-auto lg:mt-[16.6dvh] lg:w-[720px] lg:rounded-14 lg:shadow-pop lg:open:animate-[fadeIn_200ms]',
        isForm && 'lg:m-auto lg:w-[460px] lg:rounded-14 lg:shadow-pop lg:open:animate-[fadeIn_200ms]',
        className,
      )}
    >
      <div
        className={cn('flex max-h-[85dvh] flex-col', isWindow && 'lg:max-h-[75dvh]', isForm && 'lg:gap-[18px] lg:p-6')}
      >
        <div
          className={cn(
            'flex shrink-0 items-center pb-2.5 pl-5 pr-2 pt-4',
            isForm && 'lg:-my-[11px] lg:-mr-[13px] lg:p-0',
          )}
        >
          <h2 id={id} className={cn('grow text-17 font-semibold', (isWindow || isForm) && 'lg:text-18 lg:font-bold')}>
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
        <div
          className={cn(
            'flex min-h-0 flex-col gap-3.5 overflow-y-auto px-5 pb-4',
            isForm && 'lg:-m-1 lg:gap-[18px] lg:p-1',
          )}
        >
          {children}
        </div>
        {actions && (
          <div
            className={cn(
              'flex shrink-0 gap-2.5 border-t border-line px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-3 max-lg:[&>*]:flex-1',
              isWindow || isForm ? 'lg:justify-end lg:gap-2 lg:py-4' : 'lg:[&>*]:flex-1',
              isForm && 'lg:border-0 lg:!p-0',
            )}
          >
            {actions}
          </div>
        )}
      </div>
    </Dialog>
  );
}
