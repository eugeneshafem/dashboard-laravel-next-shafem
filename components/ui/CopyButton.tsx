'use client';

import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';
import { useToast } from './Toasts';

type CopyButtonProps = {
  /** Text that goes to the clipboard. */
  text: string;
  label: string;
  /** Message after copying. */
  message: string;
  /** box: grey square 28 px; icon: only the picture; field: the picture on a computer, a big square on a phone. */
  look?: 'icon' | 'box' | 'field';
};

export function CopyButton({ text, label, message, look = 'icon' }: CopyButtonProps) {
  const showToast = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
    } catch {
      showToast('Не вдалося скопіювати', { tone: 'error' });
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={copy}
      className={cn(
        'copy-button inline-flex shrink-0 items-center justify-center',
        look === 'box'
          ? 'fill size-7 rounded-7 bg-surface-switch text-ink [--fill:theme(colors.line.DEFAULT)] max-lg:size-8 max-lg:border max-lg:border-line-field max-lg:bg-white'
          : 'relative rounded-4 text-ink-medium transition-colors before:absolute before:-inset-2 hover:text-ink',
        look === 'field' && 'max-lg:size-10 max-lg:rounded-8 max-lg:border max-lg:border-line-field max-lg:bg-white',
      )}
    >
      <Icon name="copy" size={15} className={cn(look === 'field' && 'max-lg:size-[18px]')} />
    </button>
  );
}
