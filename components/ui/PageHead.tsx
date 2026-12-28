import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

export type Crumb = { title: string; href?: string };

type BreadcrumbsProps = {
  items: Crumb[];
  /** Edit pages have no big heading: the last crumb is the h1. */
  isHeading?: boolean;
};

/** Always one line: on a narrow screen the row scrolls. */
export function Breadcrumbs({ items, isHeading }: BreadcrumbsProps) {
  const last = items.length - 1;
  return (
    <nav aria-label="Хлібні крихти" className="breadcrumbs min-w-0 overflow-x-auto [scrollbar-width:none]">
      <ol className="flex items-center gap-[9px] whitespace-nowrap text-13 leading-[18px] text-ink-secondary">
        {items.map((item, index) => {
          const Current = isHeading ? 'h1' : 'span';
          return (
            <li key={item.href ?? item.title} className="flex items-center gap-[9px]">
              {index > 0 && <Icon name="chevronRight" />}
              {index === last ? (
                <Current aria-current="page" className="font-medium text-ink">
                  {item.title}
                </Current>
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
  text?: string;
  /** Buttons on the right. */
  actions?: ReactNode;
  className?: string;
};

/** Top of a section page. The phone design shows only the heading. */
export function PageHead({ crumbs, title, text, actions, className }: PageHeadProps) {
  return (
    <div className={cn('page-head flex items-center justify-between gap-6', className)}>
      <div className="flex min-w-0 flex-col gap-[5px]">
        <div className="max-lg:hidden">
          <Breadcrumbs items={crumbs} />
        </div>
        <h1 className="text-24 font-bold leading-[34px] tracking-[-0.02em] max-lg:leading-[29px] max-lg:tracking-normal">
          {title}
        </h1>
        {text && <p className="text-13 leading-[18px] text-ink-secondary max-lg:hidden">{text}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2 max-lg:hidden">{actions}</div>}
    </div>
  );
}
