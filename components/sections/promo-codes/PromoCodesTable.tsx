'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ColumnsMenu, useColumns, type ColumnChoice } from '@/components/ui/ColumnsMenu';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { EditLink } from '@/components/ui/EditLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterSelect, SearchField, SelectionActions } from '@/components/ui/Filters';
import { IconButton } from '@/components/ui/IconButton';
import { MobileCard } from '@/components/ui/MobileCard';
import { SelectionBar } from '@/components/ui/SelectionBar';
import { SheetOptions } from '@/components/ui/SheetList';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { useSelection } from '@/hooks/useSelection';
import { useUrlState } from '@/hooks/useUrlState';
import { formatPrice, plural } from '@/lib/format';
import { patchItem } from '@/lib/list';
import {
  discountLabel,
  PROMO_GROUPS,
  PROMO_WORDS,
  promoGroup,
  promoGroupLabel,
  promoPeriod,
  promoStage,
  promoUsage,
} from '@/lib/promoCodeOptions';
import type { PromoCode } from '@/types/promo-codes';
import type { Column } from '@/types/table';

const COLUMNS: ColumnChoice[] = [
  { key: 'discount', title: 'Знижка' },
  { key: 'group', title: 'Група' },
  { key: 'minSum', title: 'Мін. сума' },
  { key: 'period', title: 'Період' },
  { key: 'usage', title: 'Використано' },
];

/** Grey or red note under the period. */
function StageNote({ code }: { code: PromoCode }) {
  const stage = promoStage(code);
  if (stage === 'open') return null;
  return stage === 'finished' ? (
    <span className="text-danger">Завершився</span>
  ) : (
    <span className="max-lg:text-ink-secondary">Ще не почався</span>
  );
}

export function PromoCodesTable({ initialCodes }: { initialCodes: PromoCode[] }) {
  const { params, update } = useUrlState();
  const { isVisible } = useColumns(COLUMNS);
  const selection = useSelection();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [codes, setCodes] = useState(initialCodes);
  const [removing, setRemoving] = useState<string[]>([]);
  const [isGroupOpen, setIsGroupOpen] = useState(false);

  const search = params.get('q') ?? '';
  const tab = params.get('status') ?? '';
  const group = PROMO_GROUPS.find(({ value }) => value === params.get('group'))?.value ?? '';
  const rows = codes
    .filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()))
    .filter(({ isActive }) => !tab || isActive === (tab === 'on'))
    .filter((code) => !group || promoGroup(code) === group);
  const ids = rows.map(({ id }) => id);
  const reset = () => update({ q: null, status: null, group: null });

  const activeCount = codes.filter(({ isActive }) => isActive).length;
  const tabs = [
    { value: '', label: `Усі (${codes.length})` },
    { value: 'on', label: `Увімкнені (${activeCount})` },
    { value: 'off', label: `Вимкнені (${codes.length - activeCount})` },
  ];

  function remove() {
    setCodes((prev) => prev.filter(({ id }) => !removing.includes(id)));
    showToast(removing.length > 1 ? 'Промокоди видалено' : 'Промокод видалено');
    setRemoving([]);
    selection.clear();
  }
  const askRemove = () => setRemoving([...selection.ids]);

  const toggle = (code: PromoCode) => (
    <Toggle
      isOn={code.isActive}
      ariaLabel={`Статус ${code.name}`}
      onChange={(isActive) => {
        setCodes((prev) => patchItem(prev, code.id, { isActive }));
        showToast(isActive ? 'Промокод увімкнено' : 'Промокод вимкнено');
      }}
    />
  );
  const buttons = (code: PromoCode, iconSize?: number) => (
    <>
      <IconButton
        icon="pencil"
        iconSize={iconSize}
        label={`Редагувати ${code.name}`}
        href={`/promo-codes/${code.id}`}
      />
      <IconButton
        icon="trash"
        iconSize={iconSize}
        tone="danger"
        label={`${TEXT.remove} ${code.name}`}
        onClick={() => setRemoving([code.id])}
      />
    </>
  );
  const minSum = (code: PromoCode) => (code.minSum ? formatPrice(code.minSum) : '—');

  const columns: Column<PromoCode>[] = [
    {
      key: 'name',
      title: 'Промокод',
      width: 200,
      isFluid: true,
      pin: 'left',
      className: 'pl-[11px]',
      cell: ({ id, name, description }) => (
        <EditLink href={`/promo-codes/${id}`} className="block">
          <TwoLines title={<b className="font-semibold">{name}</b>} note={description} />
        </EditLink>
      ),
    },
    {
      key: 'discount',
      title: 'Знижка',
      width: 125,
      cell: (code) => <b className="whitespace-nowrap font-semibold">{discountLabel(code)}</b>,
    },
    { key: 'group', title: 'Група', width: 130, cell: promoGroupLabel },
    { key: 'minSum', title: 'Мін. сума', width: 150, cell: minSum },
    {
      key: 'period',
      title: 'Період',
      width: 235,
      cell: (code) => (
        <TwoLines title={promoPeriod(code)} note={promoStage(code) !== 'open' && <StageNote code={code} />} />
      ),
    },
    { key: 'usage', title: 'Використано', width: 150, cell: promoUsage },
    { key: 'status', title: 'Статус', width: 68, cell: toggle },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 113,
      pin: 'right',
      className: 'pr-[19px]',
      cell: (code) => <div className="flex justify-end gap-2">{buttons(code)}</div>,
    },
  ];

  return (
    <>
      <UrlTabs param="status" tabs={tabs} label="Статус промокоду" />
      <div className="flex items-center gap-2">
        <SearchField
          value={search}
          onChange={(q) => update({ q })}
          placeholder="Код промокоду"
          className="max-lg:min-w-0 max-lg:grow"
        />
        <div className="flex grow flex-wrap gap-2 max-lg:hidden">
          <FilterSelect
            title="Група"
            options={PROMO_GROUPS}
            value={group}
            onChange={(value) => update({ group: value })}
          />
          {selection.count > 0 && (
            <SelectionActions count={selection.count} onRemove={askRemove} onClear={selection.clear} />
          )}
          <ColumnsMenu choices={COLUMNS} className="ml-auto" />
        </div>
        <IconButton
          icon="filters"
          iconSize={18}
          count={group ? 1 : 0}
          label="Група покупців"
          onClick={() => setIsGroupOpen(true)}
          className="lg:hidden"
        />
      </div>
      <div className="flex items-center justify-between lg:hidden">
        <Checkbox
          checked={ids.length > 0 && ids.every(selection.has)}
          onChange={() => selection.toggleAll(ids)}
          className="gap-2.5"
        >
          <span className="text-14 font-medium text-ink">{TEXT.selectAll}</span>
        </Checkbox>
        <Button href="/promo-codes/new" aria-label="Додати промокод" className="w-11 !px-0">
          <Icon name="plus" size={20} stroke={1.5} />
        </Button>
      </div>

      <DataTable
        label="Промокоди"
        columns={columns.filter(({ key }) => isVisible(key))}
        rows={rows}
        rowId={({ id }) => id}
        rowName={({ name }) => name}
        rowHeight={58}
        selection={selection}
        empty={
          <EmptyState
            action={
              <Button variant="secondary" onClick={reset}>
                {TEXT.resetFilters}
              </Button>
            }
          />
        }
        card={(code) => (
          <MobileCard
            href={`/promo-codes/${code.id}`}
            title={code.name}
            subtitle={code.description}
            status={<b className="shrink-0 text-17 font-bold">{discountLabel(code)}</b>}
            isSelected={selection.has(code.id)}
            onSelect={() => selection.toggle(code.id)}
            rows={[
              { label: 'Група', value: promoGroupLabel(code) },
              { label: 'Мін. сума', value: minSum(code) },
              {
                label: 'Період',
                value: promoPeriod(code),
                note: promoStage(code) !== 'open' && <StageNote code={code} />,
              },
              { label: 'Використано', value: promoUsage(code) },
            ]}
            actions={
              <>
                <div className="grow">{toggle(code)}</div>
                {buttons(code, 18)}
              </>
            }
          />
        )}
      />

      <SelectionBar count={selection.count} onRemove={askRemove} onClear={selection.clear} />
      <BottomSheet isOpen={isGroupOpen} onClose={() => setIsGroupOpen(false)} title="Група покупців">
        <SheetOptions
          options={PROMO_GROUPS}
          value={group}
          onSelect={(value) => {
            update({ group: value });
            setIsGroupOpen(false);
          }}
        />
      </BottomSheet>
      <ConfirmModal
        isOpen={removing.length > 0}
        onClose={() => setRemoving([])}
        onConfirm={remove}
        title={removing.length > 1 ? 'Видалити промокоди?' : 'Видалити промокод?'}
        text={`${removing.length > 1 ? `Вибрано ${plural(removing.length, PROMO_WORDS)}. ` : ''}У старих замовленнях знижка залишиться.`}
      />
    </>
  );
}
