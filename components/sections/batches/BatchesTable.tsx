'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChips, SearchField } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { Pagination } from '@/components/ui/Pagination';
import { PeriodFilter, PeriodSheet, periodLabel, periodRange } from '@/components/ui/PeriodFilter';
import { StateBadge } from '@/components/ui/StateBadge';
import { UrlTabs } from '@/components/ui/Tabs';
import { TEXT } from '@/config/texts';
import { usePagedRows } from '@/hooks/usePagedRows';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { useUrlState } from '@/hooks/useUrlState';
import { BATCH_STATES } from '@/lib/batchOptions';
import { cn } from '@/lib/cn';
import { formatDay, formatMoment, formatTime } from '@/lib/dates';
import type { Batch } from '@/types/batches';
import type { Column } from '@/types/table';

const TABS = [
  { value: '', label: 'Усі' },
  { value: 'done', label: 'Завершені' },
  { value: 'partial', label: 'Частково' },
  { value: 'failed', label: 'З помилками' },
];
const SEARCH = '№ пакета, замовлення або ТТН';

const Errors = ({ count }: { count: number }) => (
  <span className={cn(count > 0 && 'text-danger lg:font-semibold')}>{count}</span>
);

const COLUMNS: Column<Batch>[] = [
  {
    key: 'id',
    title: 'Пакет',
    width: 140,
    className: 'pl-5',
    cell: ({ id }) => (
      <EditLink href={`/orders/ttn-batches/${id}`} className="font-semibold">
        №{id}
      </EditLink>
    ),
  },
  { key: 'state', title: 'Статус', width: 190, cell: ({ state }) => <StateBadge state={BATCH_STATES[state]} /> },
  { key: 'total', title: 'Усього ТТН', width: 150, cell: ({ total }) => total },
  { key: 'created', title: 'Створено', width: 150, cell: ({ created }) => created },
  { key: 'errors', title: 'Помилки', width: 150, cell: ({ errors }) => <Errors count={errors} /> },
  { key: 'author', title: 'Створив', width: 230, cell: ({ author }) => author },
  {
    key: 'date',
    title: 'Дата',
    width: 194,
    cell: ({ createdAt }) => <TwoLines title={formatDay(createdAt)} note={formatTime(createdAt)} />,
  },
  {
    key: 'actions',
    title: <span className="sr-only">Дії</span>,
    width: 170,
    pin: 'right',
    align: 'right',
    className: 'pr-5',
    cell: ({ id }) => <IconButton icon="eye" label={`Переглянути №${id}`} href={`/orders/ttn-batches/${id}`} />,
  },
];

export function BatchesTable({ batches }: { batches: Batch[] }) {
  const { params, update } = useUrlState();
  const { period, setPeriod } = useUrlPeriod();
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);

  const search = params.get('q') ?? '';
  const state = params.get('state') ?? '';
  const range = periodRange(period);
  const words = search.toLowerCase();
  const found = batches
    .filter((batch) => !state || batch.state === state)
    .filter(
      ({ id, orders }) =>
        !words ||
        [id, ...orders.flatMap((order) => [order.id, order.number ?? ''])].some((text) => `№${text}`.includes(words)),
    )
    .filter(({ createdAt }) => !range || (createdAt.slice(0, 10) >= range.from && createdAt.slice(0, 10) <= range.to));
  const { rows, pages } = usePagedRows(found);
  const reset = () => update({ q: null, state: null, period: null, from: null, to: null });

  return (
    <>
      <UrlTabs param="state" tabs={TABS} label="Статус пакета" />
      <div className="flex gap-2">
        <SearchField value={search} onChange={(q) => update({ q })} placeholder={SEARCH} className="max-lg:grow" />
        <div className="max-lg:hidden">
          <PeriodFilter value={period} onChange={setPeriod} />
        </div>
        <IconButton
          icon="calendar"
          iconSize={18}
          label="Період"
          onClick={() => setIsPeriodOpen(true)}
          className="lg:hidden"
        />
      </div>
      <FilterChips
        chips={range ? [{ key: 'period', label: periodLabel(period), onRemove: () => setPeriod({ preset: '' }) }] : []}
        onReset={reset}
      />
      <DataTable
        label="Пакети ТТН"
        columns={COLUMNS}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ id }) => `№${id}`}
        rowHeight={58}
        className="lg:mt-1"
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={reset}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(batch) => (
          <MobileCard
            href={`/orders/ttn-batches/${batch.id}`}
            title={`№${batch.id}`}
            status={<StateBadge state={BATCH_STATES[batch.state]} />}
            note={formatMoment(batch.createdAt, ', ')}
            rows={[
              { label: 'Усього ТТН', value: batch.total },
              { label: 'Створено', value: batch.created },
              { label: 'Помилки', value: <Errors count={batch.errors} /> },
              { label: 'Створив', value: batch.author },
            ]}
            actions={
              <Button variant="secondary" href={`/orders/ttn-batches/${batch.id}`} className="grow">
                Переглянути
              </Button>
            }
          />
        )}
      />
      <Pagination {...pages} />
      <PeriodSheet isOpen={isPeriodOpen} onClose={() => setIsPeriodOpen(false)} value={period} onChange={setPeriod} />
    </>
  );
}
