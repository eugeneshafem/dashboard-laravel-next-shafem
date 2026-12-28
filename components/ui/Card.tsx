import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type CardProps = {
  title?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  /** Content goes to the edges: a table inside. */
  isFlush?: boolean;
  /** Smaller gaps around the heading: catalogue pages. */
  isTight?: boolean;
  className?: string;
};

/** White block of an edit page. */
export function Card({ title, aside, children, isFlush, isTight, className }: CardProps) {
  return (
    <section className={cn('card rounded-12 border border-line bg-white', className)}>
      {title && (
        <div
          className={cn('flex items-center gap-3 px-5 max-lg:px-4 max-lg:pt-[17px]', isTight ? 'pt-4' : 'pt-[18px]')}
        >
          <h2
            className={cn(
              'grow text-15 font-semibold max-lg:text-16 max-lg:leading-[20px]',
              isTight ? 'leading-[19px]' : 'leading-[20px]',
            )}
          >
            {title}
          </h2>
          {aside}
        </div>
      )}
      {isFlush ? (
        children
      ) : (
        <div
          className={cn(
            'flex flex-col px-5 pb-5 max-lg:gap-3.5 max-lg:px-4 max-lg:pb-4',
            isTight ? 'gap-3.5 pt-[13px]' : 'gap-4 pt-4 max-lg:pt-3.5',
          )}
        >
          {children}
        </div>
      )}
    </section>
  );
}

/** «Замовлень … 2»: names on the left, values on the right. */
export function DataRows({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="data-rows flex flex-col gap-4 text-13 leading-[16px] max-lg:gap-3.5 max-lg:text-14 max-lg:leading-[17px]">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-3">
          <dt className="text-ink-secondary">{row.label}</dt>
          <dd className="text-right font-medium">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

type StatCardProps = {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  size?: 'md' | 'sm';
  /** Red number: errors. */
  isAlert?: boolean;
  className?: string;
};

/** Statistics tile with a big number. */
export function StatCard({ label, value, note, size = 'md', isAlert, className }: StatCardProps) {
  const isSmall = size === 'sm';
  return (
    <div
      className={cn(
        'stat-card flex flex-col rounded-12 border border-line bg-white px-5',
        isSmall ? 'gap-2 py-4 max-lg:gap-1 max-lg:p-3.5' : 'gap-1.5 py-[18px] max-lg:p-3.5',
        className,
      )}
    >
      <p
        className={cn(
          'text-13 leading-[16px]',
          isSmall ? 'text-ink-secondary' : 'font-medium text-ink-medium max-lg:text-12 max-lg:leading-[15px]',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          'font-bold',
          isSmall ? 'text-22 leading-[27px]' : 'text-30 leading-[37px] max-lg:text-21 max-lg:leading-[26px]',
          isAlert && 'text-danger',
        )}
      >
        {value}
      </p>
      {note && <p className="text-12.5 leading-[15px] text-ink-secondary max-lg:text-12">{note}</p>}
    </div>
  );
}
