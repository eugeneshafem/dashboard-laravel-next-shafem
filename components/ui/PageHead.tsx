import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

export type Crumb = { title: string; href?: string };

/** Always one line: on a narrow screen the row scrolls. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const last = items.length - 1;
  return (
    <nav aria-label="Хлібні крихти" className="breadcrumbs min-w-0 overflow-x-auto [scrollbar-width:none]">
      <ol className="flex items-center gap-[9px] whitespace-nowrap text-13 leading-[18px] text-ink-secondary">
        {items.map((item, index) => {
          return (
            <li key={item.href ?? item.title} className="flex items-center gap-[9px]">
              {index > 0 && <Icon name="chevronRight" />}
              {index === last ? (
                <span aria-current="page" className="font-medium text-ink">
                  {item.title}
                </span>
              ) : item.href ? (
                <Link href={item.href} className="transition-colors hover:text-ink">
                  {item.title}
                </Link>
              ) : (
                item.title
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type PageHeadProps = {
  crumbs: Crumb[];
  title: string;
  text?: ReactNode;
  /** The text is also in the phone design. */
  hasMobileText?: boolean;
  /** Catalogue pages: smaller line heights of the crumbs and the heading. */
  isTight?: boolean;
  /** Buttons on the right. */
  actions?: ReactNode;
  className?: string;
};

/** Top of a section page. The phone design shows only the heading. */
export function PageHead({ crumbs, title, text, hasMobileText, isTight, actions, className }: PageHeadProps) {
  return (
    <div className={cn('page-head flex items-center justify-between gap-6', isTight && 'page-head--tight', className)}>
      <div
        className={cn(
          'flex min-w-0 flex-col gap-[5px]',
          hasMobileText && (isTight ? 'max-lg:gap-[11px]' : 'max-lg:gap-3.5'),
        )}
      >
        <div className={cn('max-lg:hidden', isTight && '[&_ol]:leading-[16px]')}>
          <Breadcrumbs items={crumbs} />
        </div>
        <h1
          className={cn(
            'text-24 font-bold max-lg:leading-[29px] max-lg:tracking-normal',
            isTight ? 'leading-[29px] tracking-[-0.01em]' : 'leading-[34px] tracking-[-0.02em]',
          )}
        >
          {title}
        </h1>
        {text && (
          <p
            className={cn(
              'text-13 text-ink-secondary',
              isTight ? 'leading-[16px]' : 'leading-[18px]',
              hasMobileText ? 'max-lg:text-14 max-lg:leading-[17px]' : 'max-lg:hidden',
            )}
          >
            {text}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 gap-2 max-lg:hidden">{actions}</div>}
    </div>
  );
}
