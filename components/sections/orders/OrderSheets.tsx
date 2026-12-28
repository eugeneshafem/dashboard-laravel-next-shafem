'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { FIELD_BOX, FieldFrame } from '@/components/ui/Field';
import type { Option } from '@/components/ui/OptionList';
import { SheetActions, SheetOptions } from '@/components/ui/SheetList';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';

export type OrderSheet =
  | { name: 'filters' | 'period' | 'bulk' | 'stickers' | 'status' }
  | { name: 'filter'; key: string }
  | { name: 'order-status'; id: string };

type Filter = { key: string; title: string; options: Option[]; value: string };

type OrderSheetsProps = {
  sheet: OrderSheet | null;
  onOpen: (sheet: OrderSheet | null) => void;
  selectedCount: number;
  found: number;
  filters: Filter[];
  onFilter: (values: Record<string, string | null>) => void;
  statuses: Option[];
  statusOf: (id: string) => string | undefined;
  /** Without an id the status goes to all the selected orders. */
  onStatus: (status: string, id?: string) => void;
  stickers: string[];
  onStickers: () => void;
  onCreateTtn: () => void;
};

/** Bottom panels of the orders list on a phone. */
export function OrderSheets(props: OrderSheetsProps) {
  const { sheet, onOpen, filters, onFilter, statuses } = props;
  const [draft, setDraft] = useState('');
  const close = () => onOpen(null);
  const isOneOf = (...names: OrderSheet['name'][]) => sheet !== null && names.includes(sheet.name);
  const filter = sheet?.name === 'filter' ? filters.find((item) => item.key === sheet.key) : undefined;
  const orderId = sheet?.name === 'order-status' ? sheet.id : undefined;

  const bulkTitles = {
    bulk: `${TEXT.bulkActions}, вибрано ${props.selectedCount}`,
    stickers: 'Розмір наклейки',
    status: 'Змінити статус',
  };
  const bulkTitle = sheet && sheet.name in bulkTitles ? bulkTitles[sheet.name as keyof typeof bulkTitles] : '';

  return (
    <>
      <BottomSheet
        isOpen={isOneOf('filters', 'filter')}
        onClose={close}
        title={filter?.title ?? TEXT.filters}
        actions={
          filter ? (
            <>
              <Button variant="secondary" onClick={() => onOpen({ name: 'filters' })}>
                Назад
              </Button>
              <Button
                onClick={() => {
                  onFilter({ [filter.key]: draft });
                  onOpen({ name: 'filters' });
                }}
              >
                {TEXT.apply}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                onClick={() => onFilter(Object.fromEntries(filters.map(({ key }) => [key, null])))}
              >
                {TEXT.reset}
              </Button>
              <Button onClick={close}>{`${TEXT.show} ${props.found}`}</Button>
            </>
          )
        }
      >
        {filter ? (
          <SheetOptions
            options={filter.options.map(({ value, label }) => ({ value, label }))}
            value={draft}
            onSelect={setDraft}
          />
        ) : (
          filters.map((item) => (
            <FieldFrame key={item.key} label={item.title} htmlFor={`filter-${item.key}`}>
              <button
                id={`filter-${item.key}`}
                type="button"
                onClick={() => {
                  setDraft(item.value);
                  onOpen({ name: 'filter', key: item.key });
                }}
                className={cn(FIELD_BOX, 'text-left text-15')}
              >
                <span className="grow">{item.options.find((option) => option.value === item.value)?.label}</span>
                <Icon name="chevronDown" stroke={1.5} className="text-ink-secondary" />
              </button>
            </FieldFrame>
          ))
        )}
      </BottomSheet>

      <BottomSheet isOpen={isOneOf('bulk', 'stickers', 'status')} onClose={close} title={bulkTitle}>
        {sheet?.name === 'bulk' && (
          <SheetActions
            actions={[
              {
                label: 'Створити ТТН',
                icon: 'truck',
                onSelect: () => {
                  close();
                  props.onCreateTtn();
                },
              },
              {
                label: 'Завантажити наклейки',
                icon: 'download',
                hasNext: true,
                onSelect: () => onOpen({ name: 'stickers' }),
              },
              { label: 'Змінити статус', icon: 'refresh', hasNext: true, onSelect: () => onOpen({ name: 'status' }) },
            ]}
          />
        )}
        {sheet?.name === 'stickers' && (
          <SheetActions
            actions={props.stickers.map((label) => ({
              label,
              onSelect: () => {
                close();
                props.onStickers();
              },
            }))}
          />
        )}
        {sheet?.name === 'status' && (
          <SheetOptions
            options={statuses}
            onSelect={(status) => {
              props.onStatus(status);
              close();
            }}
          />
        )}
      </BottomSheet>

      <BottomSheet isOpen={isOneOf('order-status')} onClose={close} title={`Статус замовлення №${orderId}`}>
        <SheetOptions
          options={statuses}
          value={orderId && props.statusOf(orderId)}
          onSelect={(status) => {
            props.onStatus(status, orderId);
            close();
          }}
        />
      </BottomSheet>
    </>
  );
}
