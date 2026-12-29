'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { StatusButton, StatusSelect } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ColumnsMenu, useColumns, type ColumnChoice } from '@/components/ui/ColumnsMenu';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChips, SearchField, SelectionActions } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { Pagination } from '@/components/ui/Pagination';
import { PeriodFilter, PeriodSheet, periodRange, titledPeriod } from '@/components/ui/PeriodFilter';
import { PhoneLink } from '@/components/ui/PhoneLink';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { SheetActions, SheetOptions } from '@/components/ui/SheetList';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { usePagedRows } from '@/hooks/usePagedRows';
import { useSelection } from '@/hooks/useSelection';
import { useUrlPeriod } from '@/hooks/useUrlPeriod';
import { useUrlState } from '@/hooks/useUrlState';
import {
  CUSTOMER_GROUPS,
  CUSTOMER_SORTS,
  CUSTOMER_WORDS,
  customerGroup,
  customerTitle,
  fullName,
} from '@/lib/customerOptions';
import { formatDate } from '@/lib/dates';
import { formatPrice, plural } from '@/lib/format';
import type { Customer, CustomerGroup } from '@/types/customers';
import type { Column, Sort } from '@/types/table';

const PERIOD = 'Реєстрація';
const COLUMNS: ColumnChoice[] = [
  { key: 'phone', title: 'Телефон' },
  { key: 'email', title: 'E-mail' },
  { key: 'group', title: 'Група' },
  { key: 'orders', title: 'Замовлень' },
  { key: 'total', title: 'Сума' },
  { key: 'date', title: PERIOD },
];
const SORTS: Record<string, (customer: Customer) => string | number> = {
  orders: ({ orders }) => orders,
  total: ({ total }) => total,
  date: ({ registeredAt }) => registeredAt,
};

type Sheet = 'period' | 'sort' | 'bulk' | 'group' | { customerId: string };

export function CustomersTable({ initialCustomers }: { initialCustomers: Customer[] }) {
  const { params, update, hrefWith } = useUrlState();
  const { isVisible } = useColumns(COLUMNS);
  const { period, setPeriod } = useUrlPeriod();
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [customers, setCustomers] = useState(initialCustomers);
  const [removing, setRemoving] = useState<string[]>([]);
  const [sheet, setSheet] = useState<Sheet>();
  const closeSheet = () => setSheet(undefined);

  const search = params.get('q') ?? '';
  const group = params.get('group') ?? '';
  const sortKey = params.get('sort') ?? '';
  // Without a choice the order is the one of the server
  const sort: Sort | undefined =
    sortKey in SORTS ? { key: sortKey, direction: params.get('dir') === 'asc' ? 'asc' : 'desc' } : undefined;
  const range = periodRange(period);
  const words = search.toLowerCase();
  const digits = search.replace(/\D/g, '');

  const found = customers
    .filter(
      (customer) =>
        !words ||
        `${fullName(customer)} ${customer.company} ${customer.phone} ${customer.email}`.toLowerCase().includes(words) ||
        (digits.length > 3 && customer.phone.replace(/\D/g, '').includes(digits)),
    )
    .filter((customer) => !group || customer.group === group)
    .filter(({ registeredAt }) => !range || (registeredAt >= range.from && registeredAt <= range.to));
  if (sort) {
    found.sort((a, b) => {
      const [x, y] = [SORTS[sort.key](a), SORTS[sort.key](b)];
      const diff = x < y ? -1 : x > y ? 1 : 0;
      return sort.direction === 'asc' ? diff : -diff;
    });
  }
  const { rows, pages } = usePagedRows(found);
  const pageIds = rows.map(({ id }) => id);

  const countOf = (value: CustomerGroup) => customers.filter((customer) => customer.group === value).length;
  const tabs = [
    { value: '', label: `Усі (${customers.length})` },
    { value: 'retail', label: `Роздріб (${countOf('retail')})` },
    { value: 'wholesale', label: `Опт (${countOf('wholesale')})` },
  ];
  const resetFilters = () => update({ q: null, group: null, period: null, from: null, to: null });

  function setGroup(ids: Iterable<string>, value: CustomerGroup) {
    const set = new Set(ids);
    setCustomers((prev) => prev.map((customer) => (set.has(customer.id) ? { ...customer, group: value } : customer)));
    showToast(`Групу змінено на «${customerGroup(value).label}»`);
  }
  function setSelectedGroup(value: CustomerGroup) {
    setGroup(selection.ids, value);
    selection.clear();
  }

  function remove() {
    setCustomers((prev) => prev.filter(({ id }) => !removing.includes(id)));
    showToast(removing.length > 1 ? 'Покупців видалено' : 'Покупця видалено');
    setRemoving([]);
    selection.clear();
  }

  const askSelection = () => showToast('Спочатку виберіть покупців', { tone: 'error' });
  const openBulk = () => (selection.count ? setSheet('bulk') : askSelection());
  const askRemove = () => setRemoving([...selection.ids]);

  const removeButton = (customer: Customer, iconSize?: number) => (
    <IconButton
      icon="trash"
      iconSize={iconSize}
      tone="danger"
      label={`${TEXT.remove}: ${customerTitle(customer)}`}
      onClick={() => setRemoving([customer.id])}
    />
  );

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      title: 'Покупець',
      width: 220,
      isFluid: true,
      pin: 'left',
      className: 'pl-[11px]',
      cell: (customer) => (
        <EditLink href={`/customers/${customer.id}`} className="block">
          <TwoLines isStrong title={fullName(customer) || '—'} note={customer.company} />
        </EditLink>
      ),
    },
    { key: 'phone', title: 'Телефон', width: 165, cell: ({ phone }) => <PhoneLink phone={phone} /> },
    {
      key: 'email',
      title: 'E-mail',
      width: 215,
      cell: ({ email }) => <span className="block truncate">{email}</span>,
    },
    {
      key: 'group',
      title: 'Група',
      width: 130,
      cell: (customer) => (
        <StatusSelect
          label={`Група, ${customerTitle(customer)}`}
          options={CUSTOMER_GROUPS}
          value={customer.group}
          onChange={(value) => setGroup([customer.id], value)}
        />
      ),
    },
    { key: 'orders', title: 'Замовлень', width: 120, sortable: true, cell: ({ orders }) => orders },
    {
      key: 'total',
      title: 'Сума',
      width: 150,
      sortable: true,
      cell: ({ total }) => <b className="whitespace-nowrap font-semibold">{formatPrice(total)}</b>,
    },
    {
      key: 'date',
      title: PERIOD,
      width: 150,
      sortable: true,
      cell: ({ registeredAt }) => formatDate(registeredAt),
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 127,
      pin: 'right',
      className: 'pr-[19px]',
      cell: (customer) => (
        <div className="flex justify-end gap-2">
          <IconButton
            icon="pencil"
            label={`Редагувати: ${customerTitle(customer)}`}
            href={`/customers/${customer.id}`}
          />
          {removeButton(customer)}
        </div>
      ),
    },
  ];

  return (
    <>
      <UrlTabs isCompact param="group" tabs={tabs} label="Група покупців" />
      <div className="flex flex-wrap items-center gap-2 max-lg:hidden">
        <SearchField value={search} onChange={(q) => update({ q })} placeholder="Ім’я, телефон або e-mail" />
        <PeriodFilter title={PERIOD} value={period} onChange={setPeriod} />
        {selection.count ? (
          <>
            <ActionMenu
              label={TEXT.bulkActions}
              actions={[
                {
                  label: 'Змінити групу',
                  icon: 'refresh',
                  children: CUSTOMER_GROUPS.map(({ value, label }) => ({
                    label,
                    onSelect: () => setSelectedGroup(value),
                  })),
                },
              ]}
              trigger={(props) => (
                <Button {...props} hasList>
                  {`${TEXT.bulkActions} (${selection.count})`}
                </Button>
              )}
            />
            <SelectionActions onRemove={askRemove} onClear={selection.clear} />
          </>
        ) : (
          <Button hasList onClick={askSelection}>
            {TEXT.bulkActions}
          </Button>
        )}
        <ColumnsMenu choices={COLUMNS} className="ml-auto" />
      </div>
      <div className="flex gap-2 lg:hidden">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="Ім’я, телефон або e-mail"
          className="min-w-0 grow"
        />
        <IconButton
          icon="calendar"
          iconSize={18}
          count={range && 1}
          label="Період реєстрації"
          onClick={() => setSheet('period')}
        />
        <IconButton icon="sort" iconSize={18} label="Сортування" onClick={() => setSheet('sort')} />
      </div>
      <FilterChips
        chips={
          range
            ? [{ key: 'period', label: titledPeriod(PERIOD, period), onRemove: () => setPeriod({ preset: '' }) }]
            : []
        }
        onReset={resetFilters}
      />
      <div className="flex items-center gap-2 lg:hidden">
        <Checkbox
          checked={pageIds.length > 0 && pageIds.every(selection.has)}
          onChange={() => selection.toggleAll(pageIds)}
          className="grow gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <Button href="/customers/new" aria-label="Додати покупця" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
        <Button hasList onClick={openBulk}>
          {TEXT.bulkActions}
        </Button>
      </div>

      <DataTable
        label="Покупці"
        columns={columns.filter(({ key }) => isVisible(key))}
        rows={rows}
        rowId={({ id }) => id}
        rowName={customerTitle}
        rowHeight={58}
        selection={selection}
        sort={sort}
        sortHref={(key) => hrefWith({ sort: key, dir: sort?.key === key && sort.direction === 'desc' ? 'asc' : null })}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={resetFilters}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(customer) => (
          <MobileCard
            href={`/customers/${customer.id}`}
            title={customerTitle(customer)}
            heading={fullName(customer) || '—'}
            subtitle={customer.company}
            status={
              <StatusButton
                isLarge
                status={customerGroup(customer.group)}
                label={`Група, ${customerTitle(customer)}`}
                onClick={() => setSheet({ customerId: customer.id })}
              />
            }
            isSelected={selection.has(customer.id)}
            onSelect={() => selection.toggle(customer.id)}
            rows={[
              { label: 'Телефон', value: <PhoneLink phone={customer.phone} /> },
              { label: 'E-mail', value: <span className="[overflow-wrap:anywhere]">{customer.email}</span> },
              { label: 'Замовлень', value: customer.orders },
              {
                label: 'Сума',
                value: <b className="block text-17 font-bold leading-[21px]">{formatPrice(customer.total)}</b>,
              },
              { label: PERIOD, value: formatDate(customer.registeredAt) },
            ]}
            actions={
              <>
                <Button variant="secondary" icon="pencil" href={`/customers/${customer.id}`} className="grow">
                  Редагувати
                </Button>
                {removeButton(customer, 18)}
              </>
            }
          />
        )}
      />
      <Pagination {...pages} selected={selection.count} />

      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear}>
        <Button hasList onClick={openBulk}>
          {TEXT.bulkActions}
        </Button>
      </SelectionBar>
      <PeriodSheet isOpen={sheet === 'period'} onClose={closeSheet} value={period} onChange={setPeriod} />
      <BottomSheet isOpen={sheet === 'sort'} onClose={closeSheet} title="Сортування">
        <SheetOptions
          options={CUSTOMER_SORTS}
          value={sort && `${sort.key}-${sort.direction}`}
          onSelect={(value) => {
            const [key, direction] = value.split('-');
            update({ sort: key, dir: direction === 'asc' ? 'asc' : null });
            closeSheet();
          }}
        />
      </BottomSheet>
      <BottomSheet
        isOpen={sheet === 'bulk' || sheet === 'group'}
        onClose={closeSheet}
        title={sheet === 'group' ? 'Змінити групу' : `${TEXT.bulkActions}, вибрано ${selection.count}`}
      >
        {sheet === 'group' ? (
          <SheetOptions
            options={CUSTOMER_GROUPS}
            onSelect={(value) => {
              setSelectedGroup(value);
              closeSheet();
            }}
          />
        ) : (
          <SheetActions
            actions={[{ label: 'Змінити групу', icon: 'users', hasNext: true, onSelect: () => setSheet('group') }]}
          />
        )}
      </BottomSheet>
      <BottomSheet isOpen={typeof sheet === 'object'} onClose={closeSheet} title="Група покупця">
        <SheetOptions
          options={CUSTOMER_GROUPS}
          value={typeof sheet === 'object' ? customers.find(({ id }) => id === sheet.customerId)?.group : undefined}
          onSelect={(value) => {
            if (typeof sheet === 'object') setGroup([sheet.customerId], value);
            closeSheet();
          }}
        />
      </BottomSheet>
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити покупців?' : 'Видалити покупця?'}
        text={
          removing.length > 1
            ? `Вибрано ${plural(removing.length, CUSTOMER_WORDS)}. Їхні замовлення залишаться в таблиці замовлень.`
            : 'Його замовлення залишаться в таблиці замовлень.'
        }
      />
    </>
  );
}
