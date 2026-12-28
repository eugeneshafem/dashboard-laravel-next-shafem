import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type MenuButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; isCross?: boolean };

/** Three lines that turn into a cross: first they meet in the middle, then rotate. */
export function MenuButton({ label, isCross, className, ...props }: MenuButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      // CLIENT: a visible rectangular button, bigger than in the design
      className={cn('burger relative h-11 w-[52px] shrink-0 rounded-8', isCross && 'burger--cross', className)}
      {...props}
    >
      <span aria-hidden="true" className="burger__lines" />
    </button>
  );
}
