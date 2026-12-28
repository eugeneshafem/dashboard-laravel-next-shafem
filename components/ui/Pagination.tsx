'use client';

import { Icon } from '@/components/icons/Icon';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { useUrlState } from '@/hooks/useUrlState';
import { cn } from '@/lib/cn';
import { OptionList } from './OptionList';
import { Popover } from './Popover';
import { UrlLink } from './UrlLink';

type PaginationProps = {
  total: number;
  page: number;
  pageSize: number;
  /** Number of selected rows: «Вибрано 10 з 14». */
  selected?: number;
};

const SIZES = SETTINGS.pageSizes.map((size) => ({ value: String(size), label: String(size) }));
const BOX =
  'flex h-[34px] items-center justify-center rounded-8 border border-line-field text-13 max-lg:h-11 max-lg:text-14';

/** 1 2 … 25: the first, the last and the neighbours of the current page. */
function visiblePages(page: number, last: number): (number | 'gap')[] {
  const near = Array.from({ length: last }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === last || Math.abs(n - page) <= 1,
  );
  return near.flatMap((n, i) => (i && n - near[i - 1] > 1 ? ['gap' as const, n] : [n]));
}

export function Pagination({ total, page, pageSize, selected = 0 }: PaginationProps) {
  const { hrefWith, update } = useUrlState();
  const last = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(page * pageSize, total);
  const shown = total ? `${from}–${to}` : '0';
  const hrefOf = (n: number) => hrefWith({ page: n > 1 ? n : null });

  const step = (label: string, target: number) =>
    target < 1 || target > last ? (
      <span
        aria-disabled="true"
        className={cn(
          BOX,
          'bg-white px-[13px] font-medium text-ink-muted max-lg:border-transparent max-lg:bg-surface-switch max-lg:text-ink-secondary',
        )}
      >
        {label}
      </span>
    ) : (
      <UrlLink
        isToTop
        href={hrefOf(target)}
        className={cn(BOX, 'fill bg-white px-[13px] font-medium [--fill:theme(colors.surface.hover)]')}
      >
        {label}
      </UrlLink>
    );

  return (
    <div className="pagination flex flex-wrap items-center justify-between gap-3">
      <p className="text-13 text-ink-secondary max-lg:min-w-0 max-lg:flex-1">
        {selected
          ? `Вибрано ${selected} з ${total}\u00A0\u00A0 · \u00A0\u00A0Показано ${shown}`
          : `Показано ${shown} з ${total}`}
      </p>
      {/* On a phone the page buttons stand in a row of their own */}
      <div className="flex flex-wrap items-center gap-1.5 max-lg:contents">
        <div className="flex items-center gap-[9px] pr-2.5 max-lg:pr-0">
          <span className="text-13 text-ink-secondary">{TEXT.rows}</span>
          <Popover
            label={TEXT.rows}
            matchWidth
            trigger={(props, isOpen) => (
              <button
                {...props}
                type="button"
                aria-label={`${TEXT.rows}: ${pageSize}`}
                data-open={isOpen}
                className="field flex h-[34px] items-center gap-2 px-2.5 text-13 font-medium max-lg:h-11"
              >
                {pageSize}
                <Icon name="chevronDown" className="text-ink-secondary" />
              </button>
            )}
          >
            {(close) => (
              <div className="min-w-24 rounded-8 border border-line bg-white shadow-pop">
                <OptionList
                  hasCheck={false}
                  options={SIZES}
                  value={String(pageSize)}
                  onSelect={(size) => {
                    update({ rows: size === SIZES[0].value ? null : size });
                    close();
                  }}
                />
              </div>
            )}
          </Popover>
        </div>
        <nav aria-label="Сторінки" className="flex flex-wrap gap-1.5 max-lg:w-full max-lg:justify-center">
          {step(TEXT.prev, page - 1)}
          {visiblePages(page, last).map((n, index) =>
            n === 'gap' ? (
              <span key={`gap-${index}`} className={cn(BOX, 'w-[34px] bg-white font-medium max-lg:hidden')}>
                …
              </span>
            ) : (
              <UrlLink
                isToTop
                key={n}
                href={hrefOf(n)}
                aria-current={n === page ? 'page' : undefined}
                className={cn(
                  BOX,
                  'min-w-[34px] px-1 font-semibold max-lg:min-w-11',
                  // Otherwise the buttons do not fit in one row; «Назад» leads there anyway
                  n === page - 1 && n > 1 && 'max-lg:hidden',
                  n === page
                    ? 'border-accent bg-accent text-white'
                    : 'fill bg-white [--fill:theme(colors.surface.hover)]',
                )}
              >
                {n}
              </UrlLink>
            ),
          )}
          {step(TEXT.next, page + 1)}
        </nav>
      </div>
    </div>
  );
}
