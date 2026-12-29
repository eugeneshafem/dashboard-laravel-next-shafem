'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Checkbox } from './Checkbox';
import { EditLink } from './EditLink';

type MobileCardProps = {
  /** Page of the record: the picture and the title open it. */
  href?: string;
  /** Name of the record: heading and the name of the checkbox. */
  title: string;
  /** Shown instead of the title, for example a badge. */
  heading?: ReactNode;
  /** Grey line right under the title: company, description. */
  subtitle?: ReactNode;
  /** Mark next to the title. */
  mark?: ReactNode;
  /** The mark stands under the title. */
  isMarkBelow?: boolean;
  /** Status in the top right corner. */
  status?: ReactNode;
  note?: ReactNode;
  /** Picture on the left: the title takes two lines, the note and the mark stand under it. */
  photo?: ReactNode;
  /** Wide picture above the title, the checkbox stands next to it. */
  cover?: ReactNode;
  /** Six dots before the checkbox. */
  handle?: ReactNode;
  /** Small picture before the title, in one line with it. */
  logo?: ReactNode;
  isSelected?: boolean;
  onSelect?: () => void;
  /** isStacked: a long value under the caption. */
  rows: { label: string; value: ReactNode; note?: ReactNode; isStacked?: boolean }[];
  /** Opened content above the buttons. */
  details?: ReactNode;
  /** Buttons at the bottom. */
  actions?: ReactNode;
  /** No line between the title and the first row. */
  hasPlainHead?: boolean;
  className?: string;
};

/** Table row on a phone. */
export function MobileCard({
  href,
  title,
  heading,
  subtitle,
  mark,
  isMarkBelow,
  status,
  note,
  photo,
  cover,
  handle,
  logo,
  isSelected,
  onSelect,
  rows,
  details,
  actions,
  hasPlainHead,
  className,
}: MobileCardProps) {
  /** Link to the record around the title or a picture. */
  const linked = (content: ReactNode, classes?: string, isExtra?: boolean) =>
    href && content ? (
      <EditLink href={href} isExtra={isExtra} className={classes}>
        {content}
      </EditLink>
    ) : (
      content
    );

  return (
    <article
      className={cn(
        'mobile-card rounded-12 border p-3.5',
        isSelected ? 'border-accent bg-row-selected' : 'border-line bg-white',
        className,
      )}
    >
      {photo && (
        <div className="flex gap-3 pb-3">
          {onSelect && (
            <Checkbox
              aria-label={`Вибрати ${title}`}
              checked={isSelected ?? false}
              onChange={onSelect}
              className="self-start"
            />
          )}
          {linked(photo, 'shrink-0 self-start', true)}
          <div className="flex min-w-0 grow flex-col items-start gap-1">
            {linked(
              <>
                <h2 className="text-15 font-semibold leading-[18px] [overflow-wrap:anywhere]">{heading ?? title}</h2>
                {note && <p className="pt-1 text-13 leading-[16px] text-ink-secondary">{note}</p>}
              </>,
              'block',
            )}
            {mark}
          </div>
          {status}
        </div>
      )}
      {cover && (
        <div className="flex flex-col gap-3 pb-3">
          <div className="flex gap-3">
            {onSelect && (
              <Checkbox
                aria-label={`Вибрати ${title}`}
                checked={isSelected ?? false}
                onChange={onSelect}
                className="self-start"
              />
            )}
            <div className="min-w-0 grow">{linked(cover, 'block !w-full', true)}</div>
          </div>
          <div className="flex flex-col items-start gap-1.5">
            {linked(
              <h2 className="text-16 font-semibold leading-[20px] [overflow-wrap:anywhere]">{heading ?? title}</h2>,
              'block',
            )}
            {mark}
          </div>
        </div>
      )}
      {!photo && !cover && (
        <div className={cn('flex items-center gap-2.5', !note && !hasPlainHead && 'pb-3')}>
          {handle}
          {onSelect && <Checkbox aria-label={`Вибрати ${title}`} checked={isSelected ?? false} onChange={onSelect} />}
          {linked(logo, 'shrink-0', true)}
          <div className={cn('flex min-w-0 grow gap-2', isMarkBelow ? 'flex-col items-start !gap-1' : 'items-center')}>
            <div className="min-w-0 max-w-full">
              {linked(
                <>
                  <h2 className="truncate text-16 font-semibold leading-[20px]">{heading ?? title}</h2>
                  {subtitle && <p className="truncate pt-0.5 text-13 leading-[16px] text-ink-secondary">{subtitle}</p>}
                </>,
                'block',
              )}
            </div>
            {mark}
          </div>
          {status}
        </div>
      )}
      {note && !photo && <p className="pb-3 pt-1 text-13 leading-[16px] text-ink-medium">{note}</p>}
      <dl className={cn(hasPlainHead && '[&>:first-child]:border-t-0')}>
        {rows.map((row) => (
          <div
            key={row.label}
            className={cn(
              'flex border-t border-line py-[9px]',
              row.isStacked ? 'flex-col gap-1' : 'items-center justify-between gap-3',
            )}
          >
            <dt className={cn('shrink-0 text-13 leading-[18px] text-ink-secondary', Boolean(row.note) && 'self-start')}>
              {row.label}
            </dt>
            <dd className={cn('min-w-0', !row.isStacked && 'text-right')}>
              <div className="text-14 font-medium leading-[17px]">{row.value}</div>
              {row.note && <div className="pt-0.5 text-13 leading-[16px] text-ink-medium">{row.note}</div>}
            </dd>
          </div>
        ))}
      </dl>
      {details}
      {actions && <div className="flex items-center gap-2 border-t border-line pt-3">{actions}</div>}
    </article>
  );
}
