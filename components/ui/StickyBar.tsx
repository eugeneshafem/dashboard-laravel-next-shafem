'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

type StickyBarProps = {
  title: string;
  actions?: ReactNode;
  /** Lower bar of the edit pages. */
  isCompact?: boolean;
  /** Head of the page: the bar appears when it is scrolled away. */
  children: ReactNode;
};

/** Heading and buttons that stay on top while a long page is scrolled (computer). */
export function StickyBar({ title, actions, isCompact, children }: StickyBarProps) {
  const head = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!head.current) return;
    // 62px: the top bar of the site covers this part of the screen
    const observer = new IntersectionObserver(([entry]) => setIsVisible(!entry.isIntersecting), {
      rootMargin: '-62px 0px 0px 0px',
    });
    observer.observe(head.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        className={cn(
          'sticky top-[62px] z-20 -mx-6 h-0 max-lg:hidden print:hidden',
          isCompact ? '-mb-5' : '-mb-[18px]',
        )}
      >
        <div
          inert={!isVisible}
          className={cn(
            'sticky-bar flex items-center justify-between gap-6 border-b border-line px-6 transition-[opacity,visibility] duration-200',
            isCompact ? 'h-[62px] bg-surface' : 'h-16 bg-white',
            !isVisible && 'invisible opacity-0',
          )}
        >
          <p className={cn('truncate font-bold', isCompact ? 'text-16' : 'text-18')}>{title}</p>
          <div className="flex shrink-0 gap-2">{actions}</div>
        </div>
      </div>
      <div ref={head} className={cn(isCompact && 'max-lg:hidden')}>
        {children}
      </div>
    </>
  );
}
