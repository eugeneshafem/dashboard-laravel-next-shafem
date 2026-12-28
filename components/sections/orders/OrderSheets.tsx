'use client';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { FilterSheet, type SheetFilter } from '@/components/ui/FilterSheet';
import type { Option } from '@/components/ui/OptionList';
import { SheetActions, SheetOptions } from '@/components/ui/SheetList';
import { TEXT } from '@/config/texts';

export type OrderSheet =
  { name: 'filters' | 'period' | 'bulk' | 'stickers' | 'status' } | { name: 'order-status'; id: string };

type OrderSheetsProps = {
  sheet: OrderSheet | null;
  onOpen: (sheet: OrderSheet | null) => void;
  selectedCount: number;
  found: number;
  filters: SheetFilter[];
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
  const close = () => onOpen(null);
  const isOneOf = (...names: OrderSheet['name'][]) => sheet !== null && names.includes(sheet.name);
  const orderId = sheet?.name === 'order-status' ? sheet.id : undefined;

  const bulkTitles = {
    bulk: `${TEXT.bulkActions}, вибрано ${props.selectedCount}`,
    stickers: 'Розмір наклейки',
    status: 'Змінити статус',
  };
  const bulkTitle = sheet && sheet.name in bulkTitles ? bulkTitles[sheet.name as keyof typeof bulkTitles] : '';

  return (
    <>
      <FilterSheet
        isOpen={isOneOf('filters')}
        onClose={close}
        filters={filters}
        found={props.found}
        onFilter={onFilter}
      />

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
