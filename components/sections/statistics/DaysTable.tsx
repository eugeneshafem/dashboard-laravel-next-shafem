'use client';

import { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/dates';
import { formatNumber, formatPrice, plural } from '@/lib/format';
import { dayRow, totalRow, type StatRow } from '@/lib/statistics';
import type { DayStats } from '@/types/statistics';
import type { Column } from '@/types/table';

/** The rest opens with the link under the table. */
const FIRST_DAYS = 10;

const name = ({ date }: StatRow) => (date ? formatDate(date) : 'Разом');
const average = (row: StatRow) => (row.average === undefined ? '—' : formatPrice(row.average));

const COLUMNS: Column<StatRow>[] = [
  { key: 'date', title: 'Дата', width: 104, className: '!pl-[17px] font-medium', cell: name },
  { key: 'visitors', title: 'Відвідувачі', width: 112, align: 'right', cell: (row) => formatNumber(row.visitors) },
  { key: 'orders', title: 'Замовлень', width: 104, align: 'right', cell: (row) => row.orders },
  {
    key: 'revenue',
    title: 'Зароблено',
    width: 120,
    align: 'right',
    className: 'font-semibold',
    cell: (row) => formatPrice(row.revenue),
  },
  { key: 'average', title: 'Сер. чек', width: 106, align: 'right', className: '!pr-[21px]', cell: average },
];

function DayCard({ row }: { row: StatRow }) {
  const rows = [
    ['Відвідувачі', formatNumber(row.visitors)],
    ['Замовлень', row.orders],
    ['Сер. чек', average(row)],
  ];
  return (
    <article className={cn('rounded-12 border border-line px-3.5 pb-1', row.date ? 'bg-white' : 'bg-surface-switch')}>
      <div className="flex h-10 items-center justify-between border-b border-line">
        <h3 className="text-14 font-semibold">{name(row)}</h3>
        <p className="text-15 font-bold">{formatPrice(row.revenue)}</p>
      </div>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label} className="flex h-9 items-center justify-between border-b border-line last:border-b-0">
            <dt className="text-13 text-ink-secondary">{label}</dt>
            <dd className="text-14 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

/** «Заробіток за днями»: the last day first, the totals of the whole period at the bottom. */
export function DaysTable({ days }: { days: DayStats[] }) {
  const [isFull, setIsFull] = useState(false);
  const rows = days.map(dayRow).reverse();
  return (
    <>
      <DataTable
        label="Заробіток за днями"
        columns={COLUMNS}
        rows={isFull ? rows : rows.slice(0, FIRST_DAYS)}
        rowId={(row) => row.date ?? 'total'}
        rowName={name}
        rowHeight={44}
        total={totalRow(days)}
        card={(row) => <DayCard row={row} />}
      />
      {rows.length > FIRST_DAYS && (
        <button
          type="button"
          onClick={() => setIsFull(!isFull)}
          className="self-start text-13 font-medium leading-[16px] text-accent-text transition-colors hover:text-accent max-lg:py-1 max-lg:text-14 max-lg:leading-[17px]"
        >
          {isFull ? 'Згорнути' : `Показати всі ${plural(rows.length, ['день', 'дні', 'днів'])}`}
        </button>
      )}
    </>
  );
}
