'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChips, SearchField, SelectionActions } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { Pagination } from '@/components/ui/Pagination';
import { PeriodFilter, PeriodSheet, periodRange, titledPeriod } from '@/components/ui/PeriodFilter';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { usePagedRows } from '@/hooks/usePagedRows';
import { useSelection } from '@/hooks/useSelection';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { useUrlState } from '@/hooks/useUrlState';
import { cn } from '@/lib/cn';
import { formatDay, formatMoment, formatTime } from '@/lib/dates';
import { plural } from '@/lib/format';
import type { Subscriber } from '@/types/newsletter';
import type { Column } from '@/types/table';
import { ExportButton } from './ExportButton';

const WORDS = ['підписник', 'підписники', 'підписників'] as const;

export function SubscribersTable({ initialSubscribers }: { initialSubscribers: Subscriber[] }) {
  const { params, update, hrefWith } = useUrlState();
  const { period, setPeriod } = useUrlPeriod();
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [removing, setRemoving] = useState<string[]>([]);
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);

  const search = params.get('q') ?? '';
  const isOldFirst = params.get('dir') === 'asc';
  const range = periodRange(period);
  const found = subscribers
    .filter(({ email }) => email.includes(search.toLowerCase()))
    .filter(({ subscribedAt }) => {
      const day = subscribedAt.slice(0, 10);
      return !range || (day >= range.from && day <= range.to);
    });
  // The list already goes from the newest to the oldest
  const { rows, pages } = usePagedRows(isOldFirst ? found.toReversed() : found);
  const pageIds = rows.map(({ id }) => id);
  const reset = () => update({ q: null, period: null, from: null, to: null });

  function remove() {
    setSubscribers((prev) => prev.filter(({ id }) => !removing.includes(id)));
    showToast(removing.length > 1 ? 'Підписників видалено' : 'Підписника видалено');
    setRemoving([]);
    selection.clear();
  }
  const askRemove = () => setRemoving([...selection.ids]);
  const removeButton = ({ id, email }: Subscriber, iconSize?: number) => (
    <IconButton
      icon="trash"
      iconSize={iconSize}
      tone="danger"
      label={`${TEXT.remove} ${email}`}
      onClick={() => setRemoving([id])}
    />
  );

  const columns: Column<Subscriber>[] = [
    {
      key: 'email',
      title: 'E-mail',
      width: 240,
      isFluid: true,
      className: 'pl-[11px]',
      cell: ({ email }) => <span className="block truncate font-medium">{email}</span>,
    },
    {
      key: 'date',
      title: 'Дата підписки',
      width: 200,
      isFluid: true,
      sortable: true,
      className: 'pl-2.5',
      cell: ({ subscribedAt }) => <TwoLines title={formatDay(subscribedAt)} note={formatTime(subscribedAt)} />,
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 210,
      align: 'right',
      className: 'pr-[19px]',
      cell: (subscriber) => removeButton(subscriber),
    },
  ];

  return (
    <>
      <div className="flex items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="Пошук за e-mail"
          className="w-[300px] max-lg:w-auto max-lg:min-w-0 max-lg:grow"
        />
        <div className="flex gap-2 max-lg:hidden">
          <PeriodFilter value={period} onChange={setPeriod} />
          {selection.count > 0 && (
            <SelectionActions count={selection.count} onRemove={askRemove} onClear={selection.clear} />
          )}
        </div>
        <IconButton
          icon="calendar"
          iconSize={18}
          count={range && 1}
          label="Період"
          onClick={() => setIsPeriodOpen(true)}
          className="lg:hidden"
        />
      </div>
      <FilterChips
        chips={
          range
            ? [{ key: 'period', label: titledPeriod('Період', period), onRemove: () => setPeriod({ preset: '' }) }]
            : []
        }
        onReset={reset}
      />
      <div className="flex items-center justify-between lg:hidden">
        <Checkbox
          checked={pageIds.length > 0 && pageIds.every(selection.has)}
          onChange={() => selection.toggleAll(pageIds)}
          className="gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <ExportButton isIcon />
      </div>

      <DataTable
        label="Підписники"
        columns={columns}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ email }) => email}
        rowHeight={58}
        selection={selection}
        sort={params.has('dir') ? { key: 'date', direction: isOldFirst ? 'asc' : 'desc' } : undefined}
        sortHref={() => hrefWith({ dir: isOldFirst ? 'desc' : 'asc' })}
        className="max-lg:[&>ul]:gap-2.5"
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={reset}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(subscriber) => {
          const isSelected = selection.has(subscriber.id);
          return (
            <article
              className={cn(
                'subscriber flex h-[66px] items-center gap-3 rounded-12 border pl-3.5 pr-2.5',
                isSelected ? 'border-accent bg-row-selected' : 'border-line bg-white',
              )}
            >
              <Checkbox
                aria-label={`Вибрати ${subscriber.email}`}
                checked={isSelected}
                onChange={() => selection.toggle(subscriber.id)}
              />
              <div className="flex min-w-0 grow flex-col gap-[3px]">
                <h2 className="truncate text-15 font-semibold leading-[18px]">{subscriber.email}</h2>
                <p className="text-13 leading-[16px] text-ink-secondary">
                  {formatMoment(subscriber.subscribedAt, ', ')}
                </p>
              </div>
              {removeButton(subscriber, 18)}
            </article>
          );
        }}
      />
      <Pagination {...pages} selected={selection.count} />

      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear} />
      <PeriodSheet isOpen={isPeriodOpen} onClose={() => setIsPeriodOpen(false)} value={period} onChange={setPeriod} />
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити підписників?' : 'Видалити підписника?'}
        text={
          removing.length > 1
            ? `Вибрано ${plural(removing.length, WORDS)}. Вони більше не отримуватимуть листи.`
            : 'Він більше не отримуватиме листи.'
        }
      />
    </>
  );
}
