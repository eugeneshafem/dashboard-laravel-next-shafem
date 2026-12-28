'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { Breadcrumbs, type Crumb } from './PageHead';

type RecordHeadProps = {
  crumbs: Crumb[];
  /** Section the record belongs to: link above the heading on a phone. */
  backHref: string;
  title: string;
  badges?: ReactNode;
  /** Line under the heading: date, time, author. */
  meta: [string, string, string?];
  actions?: ReactNode;
  /** Icon buttons next to the heading on a phone: the badges go to the next line. */
  mobileActions?: ReactNode;
  /** On a phone the date stands in one line with the badges. */
  hasInlineMeta?: boolean;
  /** While the page is scrolled, the heading and the buttons stay on top (computer). */
  isSticky?: boolean;
};

export function MobileBack({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="mobile-back -mt-2.5 flex h-10 w-fit items-center gap-2 text-14 font-medium text-ink-medium lg:hidden print:hidden"
    >
      <Icon name="chevronLeft" size={16} />
      {TEXT.back}
    </Link>
  );
}

/** Top of a record page: order, TTN batch, request. */
export function RecordHead({
  crumbs,
  backHref,
  title,
  badges,
  meta: [date, time, author],
  actions,
  mobileActions,
  hasInlineMeta,
  isSticky,
}: RecordHeadProps) {
  const head = useRef<HTMLDivElement>(null);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    if (!isSticky || !head.current) return;
    // 62px: the top bar of the site covers this part of the screen
    const observer = new IntersectionObserver(([entry]) => setIsHidden(!entry.isIntersecting), {
      rootMargin: '-62px 0px 0px 0px',
    });
    observer.observe(head.current);
    return () => observer.disconnect();
  }, [isSticky]);

  return (
    <>
      <MobileBack href={backHref} />
      {isSticky && (
        <div className="sticky top-[62px] z-20 -mx-6 -mb-[18px] h-0 max-lg:hidden print:hidden">
          <div
            inert={!isHidden}
            className={cn(
              'record-bar flex h-16 items-center justify-between gap-6 border-b border-line bg-white px-6 transition-opacity duration-200',
              !isHidden && 'opacity-0',
            )}
          >
            <p className="truncate text-18 font-bold">{title}</p>
            <div className="flex shrink-0 gap-2">{actions}</div>
          </div>
        </div>
      )}
      <div ref={head} className="record-head flex items-center justify-between gap-6">
        <div className="flex min-w-0 grow flex-col gap-[5px] max-lg:gap-3.5">
          <div className="max-lg:hidden">
            <Breadcrumbs items={crumbs} />
          </div>
          <div
            className={cn(
              'flex flex-wrap items-center gap-3 max-lg:gap-x-2.5',
              Boolean(mobileActions || hasInlineMeta) && 'max-lg:justify-between max-lg:gap-y-3.5',
            )}
          >
            <h1 className="text-24 font-bold leading-[34px] tracking-[-0.02em] max-lg:text-20 max-lg:leading-[24px] max-lg:tracking-normal">
              {title}
            </h1>
            {mobileActions && <div className="flex gap-2 lg:hidden print:hidden">{mobileActions}</div>}
            {badges && (
              <div
                className={cn(
                  'flex flex-wrap gap-3 max-lg:gap-2',
                  Boolean(mobileActions || hasInlineMeta) && 'max-lg:w-full',
                )}
              >
                {badges}
                {hasInlineMeta && (
                  <span className="self-center text-13 leading-[16px] text-ink-secondary lg:hidden">{`${date}, ${time}`}</span>
                )}
              </div>
            )}
          </div>
          <p
            className={cn(
              'flex gap-2 text-13 leading-[18px] text-ink-secondary max-lg:gap-2.5 max-lg:leading-[16px] max-lg:text-ink-medium',
              hasInlineMeta && 'max-lg:hidden',
            )}
          >
            <span className="max-lg:hidden">
              <span className="text-ink">{date}</span>
              <span className="pl-2">{time}</span>
            </span>
            <span className="lg:hidden">{`${date}, ${time}`}</span>
            {author && <span>{author}</span>}
          </p>
        </div>
        {actions && <div className="flex shrink-0 gap-2 max-lg:hidden print:hidden">{actions}</div>}
      </div>
    </>
  );
}
