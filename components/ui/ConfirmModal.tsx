'use client';

import { useId } from 'react';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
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
};

/** Asks before something is deleted. */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  text,
  confirmLabel = TEXT.remove,
  loading,
}: ConfirmModalProps) {
  const id = useId();
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy={id}
      className="confirm-modal m-auto w-[460px] max-w-[calc(100vw-32px)] rounded-14 bg-white text-ink shadow-pop backdrop:bg-overlay/50 open:animate-[fadeIn_200ms]"
    >
      <div className="flex flex-col gap-5 p-6">
        <span className="flex size-11 items-center justify-center rounded-full bg-danger-light text-danger">
          <Icon name="trash" size={20} stroke={1.5} />
        </span>
        <div className="flex flex-col gap-2">
          <h2 id={id} className="text-18 font-bold leading-140">
            {title}
          </h2>
          {text && <p className="text-13 text-ink-medium">{text}</p>}
        </div>
        <div className="flex justify-end gap-2 max-lg:[&>*]:flex-1">
          <Button variant="secondary" wide onClick={onClose}>
            {TEXT.cancel}
          </Button>
          <Button variant="danger" icon="trash" wide loading={loading} loadingText={TEXT.removing} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
