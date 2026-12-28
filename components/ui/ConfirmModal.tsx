'use client';

import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { Button } from './Button';
import { Dialog } from './Dialog';

type ConfirmModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  text?: string;
  confirmLabel?: string;
  loading?: boolean;
  loadingText?: string;
  /** accent: a safe action, green button. */
  tone?: 'danger' | 'accent';
  icon?: IconName;
  /** Only explains why the action is impossible: one button «Зрозуміло». */
  isNotice?: boolean;
  /** Field between the text and the buttons. */
  children?: ReactNode;
};

/** Asks before something is deleted or started. */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  text,
  confirmLabel = TEXT.remove,
  loading,
  loadingText = TEXT.removing,
  tone = 'danger',
  icon = 'trash',
  isNotice,
  children,
}: ConfirmModalProps) {
  const id = useId();
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={id}
      className="confirm-modal m-auto w-[460px] max-w-[calc(100vw-32px)] rounded-14 bg-white text-ink shadow-pop backdrop:bg-overlay/50 open:animate-[fadeIn_200ms]"
    >
      <div className="flex flex-col gap-5 p-6 max-lg:gap-3.5 max-lg:px-5 max-lg:pb-5 max-lg:pt-[22px]">
        <span
          className={cn(
            'flex size-11 items-center justify-center rounded-full',
            tone === 'danger' ? 'bg-danger-light text-danger' : 'bg-accent-light text-accent-text',
          )}
        >
          <Icon name={icon} size={20} stroke={1.5} />
        </span>
        <div className="flex flex-col gap-2">
          <h2 id={id} className="text-18 font-bold leading-140">
            {title}
          </h2>
          {text && <p className="whitespace-pre-line text-13 text-ink-medium max-lg:text-14">{text}</p>}
        </div>
        {children}
        <div className="flex justify-end gap-2 max-lg:[&>*]:flex-1">
          {isNotice ? (
            <Button variant="secondary" wide onClick={onClose}>
              {TEXT.gotIt}
            </Button>
          ) : (
            <>
              <Button variant="secondary" wide onClick={onClose}>
                {TEXT.cancel}
              </Button>
              <Button
                variant={tone === 'danger' ? 'danger' : 'primary'}
                icon={icon}
                wide
                loading={loading}
                loadingText={loadingText}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}
