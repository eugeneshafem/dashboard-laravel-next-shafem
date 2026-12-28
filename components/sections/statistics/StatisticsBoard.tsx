'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, StatCard } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { PeriodFilter, PeriodSheet, periodLabel, periodRange } from '@/components/ui/PeriodFilter';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { formatNumber, formatPrice } from '@/lib/format';
import { bestProducts, dayRow, inRange, ordersByStatus, totalRow } from '@/lib/statistics';
import type { Statistics } from '@/types/statistics';
import { BestProducts } from './BestProducts';
import { DaysTable } from './DaysTable';
import { RevenueChart } from './RevenueChart';
import { StatusBars } from './StatusBars';

/** Without a period in the address the last 7 days are shown. */
const DEFAULT_PERIOD = '7';

export function StatisticsBoard({ statistics }: { statistics: Statistics }) {
  const { period, setPeriod } = useUrlPeriod(DEFAULT_PERIOD);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { online, statuses, products } = statistics;
  const lastDay = statistics.days[statistics.days.length - 1].date;
  const range = periodRange(period, lastDay);
  const days = statistics.days.filter(({ date }) => inRange(date, range));
  const total = totalRow(days);
  const [yesterday, today] = statistics.days.slice(-2).map(dayRow);

  return (
    <>
      <div className="grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-lg:gap-x-3 max-lg:gap-y-3.5">
        <StatCard
          label={
            <>
              <span className="mr-[9px] inline-block size-2 rounded-full bg-accent max-lg:mr-1.5" />
              Зараз на сайті
            </>
          }
          value={formatNumber(online)}
          note="Покупців онлайн"
        />
        <StatCard
          label="Зароблено сьогодні"
          value={formatPrice(today.revenue)}
          note={`Учора: ${formatPrice(yesterday.revenue)}`}
          className="max-lg:order-1"
        />
        <StatCard label="Замовлень сьогодні" value={today.orders} note={`Учора: ${yesterday.orders}`} />
        <StatCard
          label="Відвідувачів сьогодні"
          value={formatNumber(today.visitors)}
          note={`Учора: ${formatNumber(yesterday.visitors)}`}
          className="max-lg:order-1"
        />
      </div>

      <div className="flex items-center justify-between gap-3 max-lg:mt-1.5">
        <h2 className="text-17 font-semibold leading-[21px] max-lg:text-18 max-lg:leading-[22px]">За період</h2>
        <div className="max-lg:hidden">
          <PeriodFilter value={period} onChange={setPeriod} />
        </div>
        <Button variant="secondary" hasList onClick={() => setIsSheetOpen(true)} className="lg:hidden">
          {periodLabel(period)}
        </Button>
      </div>

      {days.length ? (
        <>
          <div className="flex items-start gap-5 max-lg:flex-col max-lg:items-stretch max-lg:gap-3.5">
            <Card
              isFlush
              isTight
              title="Зароблено за день"
              aside={
                <span className="text-17 font-bold leading-[21px] max-lg:hidden">{formatPrice(total.revenue)}</span>
              }
              className="min-w-0 grow"
            >
              <div className="px-5 max-lg:px-4">
                <p className="pt-3.5 text-22 font-bold leading-[27px] lg:hidden">{formatPrice(total.revenue)}</p>
                <RevenueChart key={`${days[0].date}-${days.length}`} days={days} />
              </div>
            </Card>
            <div className="shrink-0 xl:w-[400px]">
              <StatusBars statuses={statuses} counts={ordersByStatus(days)} total={total.orders} />
            </div>
          </div>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,682fr)_minmax(0,674fr)] max-lg:gap-3.5">
            <section className="flex min-w-0 flex-col gap-2.5 max-lg:gap-3.5">
              <h2 className="text-15 font-semibold leading-[18px] max-lg:text-18 max-lg:leading-[22px]">
                Заробіток за днями
              </h2>
              <DaysTable key={`${days[0].date}-${days.length}`} days={days} />
            </section>
            <BestProducts products={bestProducts(products, range)} />
          </div>
        </>
      ) : (
        <EmptyState
          title="За цей період даних немає"
          text="Виберіть інші дати"
          action={
            <Button variant="secondary" onClick={() => setPeriod({ preset: DEFAULT_PERIOD })}>
              Останні 7 днів
            </Button>
          }
        />
      )}
      <PeriodSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        value={period}
        onChange={(next) => setPeriod('preset' in next && !next.preset ? { preset: DEFAULT_PERIOD } : next)}
      />
    </>
  );
}
