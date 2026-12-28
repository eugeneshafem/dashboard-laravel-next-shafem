import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type CardProps = { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string };

/** White block of an edit page. */
export function Card({ title, aside, children, className }: CardProps) {
  return (
    <section className={cn('card rounded-12 border border-line bg-white', className)}>
      {title && (
        <div className="flex items-center gap-3 px-5 pt-4 max-lg:px-4">
          <h2 className="grow text-15 font-semibold leading-[18px]">{title}</h2>
          {aside}
        </div>
      )}
      <div className="flex flex-col gap-3.5 px-5 pb-5 pt-3.5 max-lg:px-4 max-lg:pb-4">{children}</div>
    </section>
  );
}

/** «Замовлень … 2»: names on the left, values on the right. */
export function DataRows({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="data-rows flex flex-col gap-3.5 text-13 leading-[16px]">
      {rows.map((row) => (
        <div key={row.label} className="flex justify-between gap-3">
          <dt className="text-ink-secondary">{row.label}</dt>
          <dd className="text-right font-medium">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Statistics tile with a big number. */
export function StatCard({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="stat-card flex flex-col gap-1.5 rounded-12 border border-line bg-white px-5 py-[18px]">
      <p className="text-13 font-medium leading-[16px] text-ink-medium">{label}</p>
      <p className="text-30 font-bold leading-[37px]">{value}</p>
      {note && <p className="text-12.5 leading-[15px] text-ink-secondary">{note}</p>}
    </div>
  );
}
