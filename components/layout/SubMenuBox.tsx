import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type SubMenuBoxProps = { id: string; isOpen: boolean; className?: string; children: ReactNode };

/** Smoothly opened part of the menu. Closed links are out of the keyboard order. */
export function SubMenuBox({ id, isOpen, className, children }: SubMenuBoxProps) {
  return (
    <div
      id={id}
      className={cn(
        'sub-menu-box grid transition-[grid-template-rows,visibility] duration-200 motion-reduce:transition-none',
        isOpen ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
