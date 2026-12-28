import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type TooltipProps = { text: string; placement?: 'top' | 'bottom'; children: ReactNode; className?: string };

/** Dark hint of an element on hover and focus. */
export function Tooltip({ text, placement = 'top', children, className }: TooltipProps) {
  return (
    <span className={cn('tooltip group/tip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
          'pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-6 bg-ink px-[9px] py-[5px] text-11.5 font-medium leading-[14px] text-white opacity-0 transition-opacity duration-200 group-focus-within/tip:opacity-100 group-hover/tip:opacity-100',
        )}
      >
        {text}
      </span>
    </span>
  );
}
