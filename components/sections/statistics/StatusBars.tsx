import { Card } from '@/components/ui/Card';
import type { StatStatus } from '@/types/statistics';

type StatusBarsProps = { statuses: StatStatus[]; counts: Record<string, number>; total: number };

/** Orders of the period by status with their share. */
export function StatusBars({ statuses, counts, total }: StatusBarsProps) {
  return (
    <Card
      isTight
      title="Замовлення за статусами"
      aside={<span className="whitespace-nowrap text-13 leading-[16px] text-ink-secondary">Усього: {total}</span>}
      className="status-bars"
    >
      <dl className="flex flex-col gap-3 max-lg:gap-3.5">
        {statuses.map(({ code, name, color }) => {
          const count = counts[code] ?? 0;
          return (
            <div
              key={code}
              className="flex flex-wrap justify-between text-13 leading-[16px] max-lg:text-14 max-lg:leading-[17px]"
            >
              <dt className="font-medium">{name}</dt>
              <dd className="font-semibold max-lg:font-bold">{count}</dd>
              <dd
                aria-hidden="true"
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-switch max-lg:mt-1.5"
              >
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${total ? (count / total) * 100 : 0}%`, background: color }}
                />
              </dd>
            </div>
          );
        })}
      </dl>
    </Card>
  );
}
