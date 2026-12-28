'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { OrderItemCard } from '@/components/cards/OrderItemCard';
import { ActionMenu, type Action } from '@/components/ui/ActionMenu';
import { StatusButton, StatusSelect } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ColumnsMenu, useColumns, type ColumnChoice } from '@/components/ui/ColumnsMenu';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CopyButton } from '@/components/ui/CopyButton';
import { DataTable, StateDot, TwoLines } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChips, FilterSelect, SearchField, SelectionActions, type Chip } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import type { Option } from '@/components/ui/OptionList';
import { Pagination } from '@/components/ui/Pagination';
import { PeriodFilter, PeriodSheet, periodLabel, periodRange } from '@/components/ui/PeriodFilter';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Tooltip } from '@/components/ui/Tooltip';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { useSelection } from '@/hooks/useSelection';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { useUrlState } from '@/hooks/useUrlState';
import { formatDay, formatMoment, formatTime } from '@/lib/dates';
import { formatPrice, plural } from '@/lib/format';
import { ORDER_WORDS, PAYMENT_STATES, paymentState, toStatusOptions, TTN_STATES, ttnLabel } from '@/lib/orderOptions';
import type { Order, PaymentState, TtnState } from '@/types/orders';
import type { Status } from '@/types/statuses';
import type { Column, Sort } from '@/types/table';
import { OrderGoods } from './OrderGoods';
import { OrderSheets, type OrderSheet } from './OrderSheets';

const TABS = [
  { value: '', label: 'Усі' },
  { value: 'new', label: 'Нові' },
  { value: 'progress', label: 'В обробці' },
  { value: 'sent', label: 'Відправлені' },
  { value: 'done', label: 'Виконані' },
  { value: 'cancelled', label: 'Скасовані' },
];
const PAYMENTS: Option<PaymentState | ''>[] = [{ value: '', label: 'Усі' }, ...PAYMENT_STATES];
const TTNS: Option<TtnState | 'none' | ''>[] = [{ value: '', label: 'Усі' }, ...TTN_STATES];
const COLUMNS: ColumnChoice[] = [
  { key: 'date', title: 'Дата' },
  { key: 'source', title: 'Джерело', isHidden: true },
  { key: 'delivery', title: 'Доставка' },
  { key: 'ttn', title: 'ТТН' },
  { key: 'payment', title: 'Оплата' },
  { key: 'status', title: 'Статус' },
];
const SORTS: Record<string, (order: Order) => string | number> = {
  id: (order) => Number(order.id),
  date: (order) => order.createdAt,
  total: (order) => order.total,
};
const STICKERS = ['85 × 85 мм', '100 × 100 мм'];

type OrdersTableProps = { initialOrders: Order[]; statuses: Status[] };

export function OrdersTable({ initialOrders, statuses }: OrdersTableProps) {
  const { params, update, hrefWith } = useUrlState();
  const { period, setPeriod } = useUrlPeriod();
  const { isVisible } = useColumns(COLUMNS);
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [orders, setOrders] = useState(initialOrders);
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const [removing, setRemoving] = useState<string[]>([]);
  const [isTtnConfirmOpen, setIsTtnConfirmOpen] = useState(false);
  const [sheet, setSheet] = useState<OrderSheet | null>(null);

  const statusOptions = toStatusOptions(statuses);
  const statusOf = (order: Order) => statusOptions.find((option) => option.value === order.status) ?? statusOptions[0];

  const search = params.get('q') ?? '';
  const payment = PAYMENTS.find((option) => option.value === params.get('payment'))?.value ?? '';
  const ttn = TTNS.find((option) => option.value === params.get('ttn'))?.value ?? '';
  const tab = params.get('status') ?? '';
  const sortKey = params.get('sort') ?? 'id';
  const sort: Sort = {
    key: sortKey in SORTS ? sortKey : 'id',
    direction: params.get('dir') === 'asc' ? 'asc' : 'desc',
  };
  const size = SETTINGS.pageSizes.find((n) => String(n) === params.get('rows')) ?? SETTINGS.pageSizes[0];
  const range = periodRange(period);
  const words = search.toLowerCase();
  const digits = search.replace(/\D/g, '');

  const found = orders
    .filter(
      ({ id, buyer, ttn: parcel }) =>
        !words ||
        `№${id} ${buyer.name} ${buyer.phone} ${parcel?.number ?? ''}`.toLowerCase().includes(words) ||
        (digits.length > 3 && buyer.phone.replace(/\D/g, '').includes(digits)),
    )
    .filter((order) => !payment || order.payment.state === payment)
    .filter((order) => !ttn || (order.ttn?.state ?? 'none') === ttn)
    .filter((order) => !tab || order.status === tab)
    .filter(({ createdAt }) => !range || (createdAt.slice(0, 10) >= range.from && createdAt.slice(0, 10) <= range.to))
    .sort((a, b) => {
      const [x, y] = [SORTS[sort.key](a), SORTS[sort.key](b)];
      const diff = x < y ? -1 : x > y ? 1 : 0;
      return sort.direction === 'asc' ? diff : -diff;
    });
  const last = Math.max(1, Math.ceil(found.length / size));
  const page = Math.min(last, Math.max(1, Math.trunc(Number(params.get('page'))) || 1));
  const rows = found.slice((page - 1) * size, page * size);
  const pageIds = rows.map((order) => order.id);

  const labelOf = (options: Option[], value: string) => options.find((option) => option.value === value)?.label;
  const chips: Chip[] = [];
  if (payment) {
    chips.push({
      key: 'payment',
      label: `Оплата: ${labelOf(PAYMENTS, payment)}`,
      onRemove: () => update({ payment: null }),
    });
  }
  if (ttn) {
    chips.push({ key: 'ttn', label: `Статус ТТН: ${labelOf(TTNS, ttn)}`, onRemove: () => update({ ttn: null }) });
  }
  if (range) chips.push({ key: 'period', label: periodLabel(period), onRemove: () => setPeriod({ preset: '' }) });

  const resetFilters = () =>
    update({ q: null, payment: null, ttn: null, status: null, period: null, from: null, to: null });

  const change = (ids: Iterable<string>, patch: (order: Order) => Partial<Order>) => {
    const set = new Set(ids);
    setOrders((prev) => prev.map((order) => (set.has(order.id) ? { ...order, ...patch(order) } : order)));
  };
  const setStatus = (ids: Iterable<string>, status: string) => change(ids, () => ({ status }));

  function createTtn(ids: Iterable<string>) {
    change(ids, (order) => (order.ttn ? {} : { ttn: { number: `204500000${order.id}`, state: 'created' } }));
    showToast('ТТН успішно створюються', { note: 'Результат буде в розділі «Пакети ТТН»' });
  }

  function remove() {
    setOrders((prev) => prev.filter((order) => !removing.includes(order.id)));
    showToast(removing.length > 1 ? 'Замовлення видалені' : 'Замовлення видалено');
    setRemoving([]);
    selection.clear();
  }

  const toggleGoods = (id: string) =>
    setOpened((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // STUB: the files will come from the server.
  const downloadStickers = () => showToast('Наклейки готуються до завантаження');
  const askSelection = () => showToast('Спочатку виберіть замовлення', { tone: 'error' });

  const actions: Action[] = [
    { label: 'Створити ТТН', icon: 'truck', onSelect: () => setIsTtnConfirmOpen(true) },
    {
      label: 'Завантажити наклейки',
      icon: 'download',
      children: STICKERS.map((label) => ({ label, onSelect: downloadStickers })),
    },
    {
      label: 'Змінити статус',
      icon: 'refresh',
      children: statusOptions.map(({ value, label, dotColor }) => ({
        label,
        dotColor,
        onSelect: () => setStatus(selection.ids, value),
      })),
    },
  ];

  const commentMark = (order: Order) =>
    order.buyerComment && (
      <Tooltip text="Є коментар">
        <span
          role="img"
          aria-label="Є коментар"
          className="flex size-5 items-center justify-center rounded-5 border border-draft-line bg-draft-bg text-draft max-lg:size-[26px] max-lg:rounded-6 max-lg:[&>svg]:size-3.5"
        >
          <Icon name="comment" />
        </span>
      </Tooltip>
    );
  const renderTtn = (order: Order) =>
    order.ttn ? (
      <span className="flex flex-col max-lg:items-end">
        <span className="leading-[17px] text-ink-secondary max-lg:text-14 max-lg:font-medium max-lg:text-ink">
          {ttnLabel(order.ttn.state)}
        </span>
        <span className="flex items-center gap-2 text-12.5 leading-[17px] max-lg:text-13 max-lg:font-normal max-lg:text-ink-medium">
          {order.ttn.number}
          <CopyButton text={order.ttn.number} label={`Копіювати ТТН ${order.ttn.number}`} message="ТТН скопійовано" />
        </span>
      </span>
    ) : (
      <Button variant="secondary" size="sm" onClick={() => createTtn([order.id])}>
        Створити ТТН
      </Button>
    );

  const columns: Column<Order>[] = [
    {
      key: 'id',
      title: 'Замовл.',
      width: 100,
      pin: 'left',
      sortable: true,
      cell: (order) => (
        <span className="flex items-center gap-2 font-semibold">
          №{order.id}
          {commentMark(order)}
        </span>
      ),
    },
    {
      key: 'date',
      title: 'Дата',
      width: 116,
      sortable: true,
      cell: (order) => <TwoLines title={formatDay(order.createdAt)} note={formatTime(order.createdAt)} />,
    },
    {
      key: 'buyer',
      title: 'Покупець',
      width: 173,
      cell: ({ buyer }) => (
        <TwoLines isStrong title={buyer.name || buyer.phone} note={buyer.name ? buyer.phone : undefined} />
      ),
    },
    { key: 'source', title: 'Джерело', width: 120, cell: (order) => order.source },
    {
      key: 'delivery',
      title: 'Доставка',
      width: 173,
      cell: ({ delivery }) => <TwoLines title={`м. ${delivery.city}`} note={delivery.point} />,
    },
    { key: 'ttn', title: 'ТТН', width: 180, cell: renderTtn },
    {
      key: 'payment',
      title: 'Оплата',
      width: 170,
      cell: (order) => (
        <TwoLines
          title={<StateDot tone={paymentState(order).dot}>{paymentState(order).label}</StateDot>}
          note={<span className="pl-3.5">{order.payment.method}</span>}
        />
      ),
    },
    {
      key: 'status',
      title: 'Статус',
      width: 131,
      cell: (order) => (
        <StatusSelect
          label={`Статус замовлення №${order.id}`}
          options={statusOptions}
          value={order.status}
          onChange={(status) => setStatus([order.id], status)}
        />
      ),
    },
    {
      key: 'total',
      title: 'Сума',
      width: 117,
      align: 'right',
      sortable: true,
      className: 'pr-[18px]',
      cell: (order) => <b className="whitespace-nowrap font-semibold">{formatPrice(order.total)}</b>,
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 170,
      pin: 'right',
      cell: (order) => {
        const isOpened = opened.has(order.id);
        return (
          <div className="flex justify-end gap-2">
            <IconButton
              icon={isOpened ? 'chevronUp' : 'chevronDown'}
              iconSize={18}
              size="row-wide"
              isPressed={isOpened}
              label={`${isOpened ? 'Сховати' : 'Показати'} товари №${order.id}`}
              aria-expanded={isOpened}
              onClick={() => toggleGoods(order.id)}
            />
            <IconButton icon="eye" size="row" label={`Переглянути №${order.id}`} href={`/orders/${order.id}`} />
            <IconButton
              icon="trash"
              size="row"
              tone="danger"
              label={`${TEXT.remove} №${order.id}`}
              onClick={() => setRemoving([order.id])}
            />
          </div>
        );
      },
    },
  ];

  const bulkButton = selection.count ? (
    <ActionMenu
      label={TEXT.bulkActions}
      actions={actions}
      trigger={(props) => (
        <Button {...props} hasList>
          {`${TEXT.bulkActions} (${selection.count})`}
        </Button>
      )}
    />
  ) : (
    <Button hasList onClick={askSelection}>
      {TEXT.bulkActions}
    </Button>
  );
  const openBulk = () => (selection.count ? setSheet({ name: 'bulk' }) : askSelection());

  return (
    <>
      <UrlTabs param="status" tabs={TABS} label="Статус замовлення" />
      <div className="flex flex-wrap items-center gap-2 max-lg:hidden">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="№, покупець, телефон або ТТН"
          className="w-[270px]"
        />
        <FilterSelect
          title="Оплата"
          options={PAYMENTS}
          value={payment}
          onChange={(value) => update({ payment: value })}
        />
        <FilterSelect title="Статус ТТН" options={TTNS} value={ttn} onChange={(value) => update({ ttn: value })} />
        <PeriodFilter value={period} onChange={setPeriod} />
        {bulkButton}
        {selection.count > 0 && (
          <SelectionActions onRemove={() => setRemoving([...selection.ids])} onClear={selection.clear} />
        )}
        <ColumnsMenu choices={COLUMNS} className="ml-auto" />
      </div>
      <div className="flex gap-2 lg:hidden">
        <SearchField value={search} onChange={(q) => update({ q })} placeholder="№, покупець, ТТН" className="grow" />
        <IconButton icon="filters" iconSize={18} label={TEXT.filters} onClick={() => setSheet({ name: 'filters' })} />
        <IconButton icon="calendar" iconSize={18} label="Період" onClick={() => setSheet({ name: 'period' })} />
      </div>
      <div className="flex items-center gap-2 lg:hidden">
        <Checkbox
          checked={pageIds.length > 0 && pageIds.every(selection.has)}
          onChange={() => selection.toggleAll(pageIds)}
          className="grow gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <Button href="/orders/new" aria-label="Нове замовлення" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
        <Button hasList onClick={openBulk}>
          {TEXT.bulkActions}
        </Button>
      </div>
      <FilterChips chips={chips} onReset={resetFilters} />

      <DataTable
        label="Замовлення"
        columns={columns.filter((column) => isVisible(column.key))}
        rows={rows}
        rowId={(order) => order.id}
        rowName={(order) => `№${order.id}`}
        selection={selection}
        sort={sort}
        sortHref={(key) =>
          hrefWith({
            sort: key === 'id' ? null : key,
            dir: sort.key === key && sort.direction === 'desc' ? 'asc' : null,
          })
        }
        expanded={{ ids: opened, render: (order) => <OrderGoods order={order} /> }}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={resetFilters}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(order) => {
          const isOpened = opened.has(order.id);
          return (
            <MobileCard
              title={`№${order.id}`}
              mark={commentMark(order)}
              status={
                <StatusButton
                  status={statusOf(order)}
                  label={`Статус замовлення №${order.id}`}
                  onClick={() => setSheet({ name: 'order-status', id: order.id })}
                />
              }
              note={formatMoment(order.createdAt, ', ')}
              isSelected={selection.has(order.id)}
              onSelect={() => selection.toggle(order.id)}
              rows={[
                { label: 'Покупець', value: order.buyer.name || '—', note: order.buyer.phone },
                { label: 'Доставка', value: `м. ${order.delivery.city}`, note: order.delivery.point },
                { label: 'ТТН', value: renderTtn(order) },
                {
                  label: 'Оплата',
                  value: (
                    <StateDot tone={paymentState(order).dot}>
                      {`${paymentState(order).label}, ${order.payment.method}`}
                    </StateDot>
                  ),
                },
                {
                  label: 'Сума',
                  value: <b className="block text-17 font-bold leading-[20px]">{formatPrice(order.total)}</b>,
                },
              ]}
              details={isOpened && order.items.map((item) => <OrderItemCard key={item.id} item={item} />)}
              actions={
                <>
                  <Button
                    variant="secondary"
                    aria-expanded={isOpened}
                    onClick={() => toggleGoods(order.id)}
                    className="grow"
                  >
                    {isOpened ? 'Сховати товари' : 'Показати товари'}
                    <Icon name={isOpened ? 'chevronUp' : 'chevronDown'} size={16} />
                  </Button>
                  <IconButton
                    icon="eye"
                    iconSize={18}
                    label={`Переглянути №${order.id}`}
                    href={`/orders/${order.id}`}
                  />
                  <IconButton
                    icon="trash"
                    iconSize={18}
                    tone="danger"
                    label={`${TEXT.remove} №${order.id}`}
                    onClick={() => setRemoving([order.id])}
                  />
                </>
              }
            />
          );
        }}
      />
      <Pagination total={found.length} page={page} pageSize={size} selected={selection.count} />

      <SelectionBar count={selection.count} onRemove={() => setRemoving([...selection.ids])} onClear={selection.clear}>
        <Button hasList onClick={openBulk}>
          {TEXT.bulkActions}
        </Button>
      </SelectionBar>
      <OrderSheets
        sheet={sheet}
        onOpen={setSheet}
        selectedCount={selection.count}
        found={found.length}
        filters={[
          { key: 'payment', title: 'Оплата', options: PAYMENTS, value: payment },
          { key: 'ttn', title: 'Статус ТТН', options: TTNS, value: ttn },
        ]}
        onFilter={update}
        statuses={statusOptions}
        statusOf={(id) => orders.find((order) => order.id === id)?.status}
        onStatus={(status, id) => setStatus(id ? [id] : selection.ids, status)}
        stickers={STICKERS}
        onStickers={downloadStickers}
        onCreateTtn={() => setIsTtnConfirmOpen(true)}
      />
      <PeriodSheet
        isOpen={sheet?.name === 'period'}
        onClose={() => setSheet(null)}
        value={period}
        onChange={setPeriod}
      />
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити замовлення?' : `Видалити замовлення №${removing[0]}?`}
        text={
          removing.length > 1
            ? `Вибрано ${plural(removing.length, ORDER_WORDS)}.\nВідновити їх буде неможливо.`
            : 'Відновити його буде неможливо.'
        }
      />
      <ConfirmModal
        tone="accent"
        icon="truck"
        isOpen={isTtnConfirmOpen}
        onClose={() => setIsTtnConfirmOpen(false)}
        onConfirm={() => {
          setIsTtnConfirmOpen(false);
          createTtn(selection.ids);
          selection.clear();
        }}
        title="Створити ТТН?"
        text={`Вибрано ${plural(selection.count, ORDER_WORDS)}.\nТТН буде створено там, де її ще немає.`}
        confirmLabel="Створити ТТН"
      />
    </>
  );
}
