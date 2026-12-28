'use client';

import { useState } from 'react';
import { ActionMenu, type Action } from '@/components/ui/ActionMenu';
import { PhoneLink } from '@/components/ui/PhoneLink';
import { StatusSelect, type StatusOption } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, StateDot, TwoLines } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChips, FilterSelect, SearchField, SelectionActions, type Chip } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import type { Option } from '@/components/ui/OptionList';
import { Pagination } from '@/components/ui/Pagination';
import { PeriodFilter, periodLabel, type Period } from '@/components/ui/PeriodFilter';
import { Select } from '@/components/ui/Select';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import type { DemoOrder, DemoStatus } from '@/data/ui-kit';
import { useSelection } from '@/hooks/useSelection';
import { useUrlState } from '@/hooks/useUrlState';
import { formatPrice } from '@/lib/format';
import type { Column, Sort } from '@/types/table';

const STATUSES: StatusOption<DemoStatus>[] = [
  { value: 'new', label: 'Новий', tone: 'new' },
  { value: 'progress', label: 'В обробці', tone: 'progress' },
  { value: 'sent', label: 'Відправлено', tone: 'sent' },
  { value: 'done', label: 'Виконано', tone: 'done' },
  { value: 'cancelled', label: 'Скасовано', tone: 'cancelled' },
];
const STATUS_TABS = [{ value: '', label: 'Усі' }, ...STATUSES];
const PAYMENTS: Option<'' | 'paid' | 'unpaid'>[] = [
  { value: '', label: 'Усі' },
  { value: 'paid', label: 'Оплачено', dot: 'green' },
  { value: 'unpaid', label: 'Не оплачено', dot: 'yellow' },
];
const noun = 'замовлення';

export function TableDemo({ orders }: { orders: DemoOrder[] }) {
  const { params, update, hrefWith } = useUrlState();
  const selection = useSelection();
  const showToast = useToast();
  const [statuses, setStatuses] = useState<Record<string, DemoStatus>>({});
  const [period, setPeriod] = useState<Period>({ preset: '' });
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const search = params.get('q') ?? '';
  const payment = PAYMENTS.find((option) => option.value === params.get('payment'))?.value ?? '';
  const tab = params.get('status') ?? '';
  const sort: Sort = {
    key: params.get('sort') === 'total' ? 'total' : 'id',
    direction: params.get('dir') === 'asc' ? 'asc' : 'desc',
  };
  const size = SETTINGS.pageSizes.find((n) => String(n) === params.get('rows')) ?? SETTINGS.pageSizes[0];

  const statusOf = (order: DemoOrder) => statuses[order.id] ?? order.status;
  const found = orders
    .filter((order) => !search || `${order.id} ${order.buyer}`.toLowerCase().includes(search.toLowerCase()))
    .filter((order) => !payment || order.isPaid === (payment === 'paid'))
    .filter((order) => !tab || statusOf(order) === tab)
    .sort((a, b) => {
      const diff = sort.key === 'total' ? a.total - b.total : Number(a.id) - Number(b.id);
      return sort.direction === 'asc' ? diff : -diff;
    });
  const last = Math.max(1, Math.ceil(found.length / size));
  const page = Math.min(last, Math.max(1, Math.trunc(Number(params.get('page'))) || 1));
  const rows = found.slice((page - 1) * size, page * size);

  const chips: Chip[] = [];
  if (payment) {
    const label = PAYMENTS.find((option) => option.value === payment)?.label;
    chips.push({ key: 'payment', label: `Оплата: ${label}`, onRemove: () => update({ payment: null }) });
  }
  if ('from' in period || period.preset) {
    chips.push({ key: 'period', label: periodLabel(period), onRemove: () => setPeriod({ preset: '' }) });
  }
  function resetFilters() {
    setPeriod({ preset: '' });
    update({ q: null, payment: null, status: null });
  }

  const actions: Action[] = [
    { label: 'Створити ТТН', icon: 'truck', onSelect: () => showToast('ТТН створено') },
    {
      label: 'Завантажити наклейки',
      icon: 'download',
      children: [{ label: '100×100' }, { label: 'A4' }],
    },
    {
      label: 'Змінити статус',
      icon: 'refresh',
      children: STATUSES.map((status) => ({
        label: status.label,
        onSelect: () =>
          setStatuses((prev) => ({
            ...prev,
            ...Object.fromEntries([...selection.ids].map((id) => [id, status.value])),
          })),
      })),
    },
  ];

  const renderStatus = (order: DemoOrder) => (
    <StatusSelect
      label={`Статус №${order.id}`}
      options={STATUSES}
      value={statusOf(order)}
      onChange={(value) => setStatuses((prev) => ({ ...prev, [order.id]: value }))}
    />
  );
  const renderPayment = (order: DemoOrder) => (
    <StateDot tone={order.isPaid ? 'green' : 'yellow'}>{order.isPaid ? 'Оплачено' : 'Не оплачено'}</StateDot>
  );
  const renderActions = (order: DemoOrder) => (
    <>
      <IconButton
        icon="copy"
        size="row"
        label={`Копіювати ${noun} №${order.id}`}
        onClick={() => showToast('Скопійовано')}
      />
      <IconButton
        icon="trash"
        size="row"
        tone="danger"
        label={`${TEXT.remove} ${noun} №${order.id}`}
        onClick={() => setIsConfirmOpen(true)}
      />
    </>
  );

  const columns: Column<DemoOrder>[] = [
    {
      key: 'id',
      title: '№',
      width: 110,
      pin: 'left',
      sortable: true,
      cell: (order) => <b className="font-semibold">{order.id}</b>,
    },
    { key: 'status', title: 'Статус', width: 150, cell: renderStatus },
    {
      key: 'buyer',
      title: 'Покупець',
      width: 220,
      cell: (order) => <TwoLines title={order.buyer} note={<PhoneLink phone={order.phone} />} />,
    },
    {
      key: 'payment',
      title: 'Оплата',
      width: 220,
      cell: (order) => <TwoLines title={order.payment} note={renderPayment(order)} />,
    },
    { key: 'date', title: 'Дата', width: 200, cell: (order) => order.date },
    {
      key: 'total',
      title: 'Сума',
      width: 140,
      align: 'right',
      sortable: true,
      className: 'pr-[18px]',
      cell: (order) => <b className="font-semibold">{formatPrice(order.total)}</b>,
    },
    {
      key: 'actions',
      title: 'Дії',
      width: 120,
      pin: 'right',
      cell: (order) => <div className="flex gap-1.5">{renderActions(order)}</div>,
    },
  ];

  const bulk = (
    <ActionMenu
      label={TEXT.bulkActions}
      actions={actions}
      trigger={(props) => (
        <Button {...props} hasList disabled={!selection.count}>
          {selection.count ? `${TEXT.bulkActions} (${selection.count})` : TEXT.bulkActions}
        </Button>
      )}
    />
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 max-lg:hidden">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="№, покупець, ТТН"
          className="w-[270px]"
        />
        <PeriodFilter value={period} onChange={setPeriod} />
        <FilterSelect
          title="Оплата"
          options={PAYMENTS}
          value={payment}
          onChange={(value) => update({ payment: value })}
        />
        {bulk}
        {selection.count > 0 && <SelectionActions onRemove={() => setIsConfirmOpen(true)} onClear={selection.clear} />}
      </div>
      <div className="flex gap-2 lg:hidden">
        <SearchField value={search} onChange={(q) => update({ q })} placeholder="№, покупець, ТТН" className="grow" />
        <IconButton icon="filters" iconSize={18} label={TEXT.filters} onClick={() => setIsSheetOpen(true)} />
      </div>
      <UrlTabs param="status" tabs={STATUS_TABS} label="Статус" />
      <FilterChips chips={chips} onReset={resetFilters} />
      <DataTable
        label="Замовлення"
        columns={columns}
        rows={rows}
        rowId={(order) => order.id}
        rowName={(order) => `№${order.id}`}
        selection={selection}
        sort={sort}
        sortHref={(key) => hrefWith({ sort: key, dir: sort.key === key && sort.direction === 'desc' ? 'asc' : null })}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={resetFilters}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(order) => (
          <MobileCard
            title={`№${order.id}`}
            status={renderStatus(order)}
            note={order.date}
            isSelected={selection.has(order.id)}
            onSelect={() => selection.toggle(order.id)}
            rows={[
              { label: 'Покупець', value: order.buyer, note: <PhoneLink phone={order.phone} /> },
              { label: 'Оплата', value: order.payment, note: renderPayment(order) },
              { label: 'Сума', value: <b className="text-17 font-bold">{formatPrice(order.total)}</b> },
            ]}
            actions={renderActions(order)}
          />
        )}
      />
      <Pagination total={found.length} page={page} pageSize={size} selected={selection.count} />

      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          setIsConfirmOpen(false);
          selection.clear();
          showToast('Замовлення видалено');
        }}
        title="Видалити замовлення?"
      />
      <BottomSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title={TEXT.filters}
        actions={
          <>
            <Button variant="secondary" onClick={resetFilters}>
              {TEXT.reset}
            </Button>
            <Button onClick={() => setIsSheetOpen(false)}>{`${TEXT.show} ${found.length}`}</Button>
          </>
        }
      >
        <Select label="Оплата" options={PAYMENTS} value={payment} onChange={(value) => update({ payment: value })} />
      </BottomSheet>
    </>
  );
}
