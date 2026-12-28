import { TEXT } from '@/config/texts';

const BAR = 'h-3 rounded-6 bg-surface-switch';

/** Grey rows while a table is loading. */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label={TEXT.loading}
      className="table-skeleton flex animate-pulse flex-col gap-6 overflow-hidden rounded-9 border border-line bg-surface-table px-6 py-[26px]"
    >
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-4 items-center gap-7">
          <span className="size-4 shrink-0 rounded-6 bg-surface-switch" />
          <span className={BAR} style={{ width: 98 + (i % 5) * 8 }} />
          <span className={BAR} style={{ width: 70 }} />
          <span className={`${BAR} max-lg:hidden`} style={{ width: 140 - (i % 5) * 10 }} />
          <span className={`${BAR} max-lg:hidden`} style={{ width: 110 }} />
          <span className={`${BAR} max-lg:hidden`} style={{ width: 80 }} />
        </div>
      ))}
    </div>
  );
}
