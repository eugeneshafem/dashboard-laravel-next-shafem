'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/dates';
import { formatNumber, formatPrice } from '@/lib/format';
import { chartScale, orderCount, shortNumber } from '@/lib/statistics';
import type { DayStats } from '@/types/statistics';

/** Up to this number of days the sums are written above the bars, for more days there is a hint. */
const FEW_DAYS = 7;
/** How many dates fit under the chart. */
const DATES = { desktop: 10, mobile: 5 };

/** Bars of the money earned per day. */
export function RevenueChart({ days }: { days: DayStats[] }) {
  const [active, setActive] = useState<string>();
  const scale = chartScale(Math.max(...days.map(({ revenue }) => revenue)));
  const isFew = days.length <= FEW_DAYS;
  const total = days.reduce((sum, { revenue }) => sum + revenue, 0);
  const last = days.length - 1;
  const step = Math.ceil(days.length / DATES.desktop);
  const mobileStep = isFew ? 1 : Math.ceil(days.length / DATES.mobile);

  return (
    <div
      role="img"
      aria-label={`Зароблено за день: ${days.length} дн., разом ${formatPrice(total)}. Суми по днях — у таблиці нижче.`}
      className="revenue-chart flex gap-3.5 pb-[42px] pt-8 text-11.5 leading-[14px] text-ink-secondary max-lg:gap-0 max-lg:pb-10 max-lg:pt-[26px] max-lg:text-11 max-lg:leading-[13px]"
    >
      <div className="flex h-[208px] w-[38px] shrink-0 flex-col justify-between max-lg:h-[178px] max-lg:w-11">
        {scale.map((value) => (
          <span key={value} className="flex h-0 items-center whitespace-nowrap">
            {shortNumber(value)}
          </span>
        ))}
      </div>
      <div className="relative h-[208px] min-w-0 grow max-lg:h-[178px]">
        <div className="absolute inset-0 flex flex-col justify-between">
          {scale.map((value) => (
            <span key={value} className="-mb-px h-px bg-line" />
          ))}
        </div>
        <div className="absolute inset-0 flex" onPointerLeave={() => setActive(undefined)}>
          {days.map((day, index) => {
            const { date, revenue } = day;
            const isActive = active === date;
            const fromEnd = last - index;
            const hasDate = fromEnd % step === 0;
            const hasMobileDate = fromEnd % mobileStep === Math.floor(mobileStep / 2);
            const height = `${(revenue / scale[0]) * 100}%`;
            return (
              <div
                key={date}
                onPointerEnter={isFew ? undefined : () => setActive(date)}
                onPointerDown={isFew ? undefined : () => setActive(date)}
                className="relative flex h-full min-w-0 flex-1 items-end justify-center"
              >
                <span
                  className={cn(
                    'chart-bar w-[62%] max-w-14 rounded-t-5 bg-accent transition-opacity duration-200 max-lg:min-h-px',
                    isFew ? 'max-lg:rounded-t-4' : 'max-lg:w-[68%] max-lg:rounded-t-[2px]',
                    active && !isActive && 'opacity-45',
                  )}
                  style={{ height }}
                />
                {isFew && (
                  <span
                    className="absolute inset-x-0 flex justify-center whitespace-nowrap pb-[5px] text-12 font-semibold leading-[15px] text-ink max-lg:pb-0.5 max-lg:text-10.5 max-lg:leading-[13px]"
                    style={{ bottom: height }}
                  >
                    {formatNumber(revenue)}
                    <span className="whitespace-pre max-lg:hidden"> ₴</span>
                  </span>
                )}
                {(hasDate || hasMobileDate) && (
                  <span
                    className={cn(
                      'absolute left-1/2 top-full -translate-x-1/2 pt-[7px] max-lg:pt-1.5',
                      !hasDate && 'lg:hidden',
                      !hasMobileDate && 'max-lg:hidden',
                    )}
                  >
                    {formatDate(date).slice(0, 5)}
                  </span>
                )}
                {isActive && (
                  <span
                    className={cn(
                      'chart-hint pointer-events-none absolute z-10 flex flex-col gap-[3px] whitespace-nowrap rounded-8 bg-ink px-3 py-2 text-12 leading-[15px] text-line',
                      index > last / 2 ? 'right-[calc(100%-2px)]' : 'left-[calc(100%-2px)]',
                    )}
                    style={{ top: `min(100% - ${height} + 6px, 100% - 69px)` }}
                  >
                    {formatDate(date)}
                    <span className="text-14 font-semibold leading-[17px] text-white">{formatPrice(revenue)}</span>
                    Замовлень: {orderCount(day)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
