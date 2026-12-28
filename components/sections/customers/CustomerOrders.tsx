'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { IconButton } from '@/components/ui/IconButton';
import { formatDate } from '@/lib/dates';
import { formatPrice, plural } from '@/lib/format';
import { ORDER_WORDS, PAYMENT_STATES, toStatusOptions } from '@/lib/orderOptions';
import type { CustomerOrder } from '@/types/customers';
import type { Status } from '@/types/statuses';
import type { Column } from '@/types/table';

/** Rows shown before «Показати всі». */
const SHORT = 5;

type CustomerOrdersProps = { orders: CustomerOrder[]; statuses: Status[]; className?: string };

/** Orders of the customer: a table on a computer, short rows on a phone. */
export function CustomerOrders({ orders, statuses, className }: CustomerOrdersProps) {
  const [isFull, setIsFull] = useState(false);
  const options = toStatusOptions(statuses);

  const status = ({ status: code }: CustomerOrder, look?: string) => {
    const option = options.find(({ value }) => value === code);
    return (
      option && (
        <Badge colors={option.colors} className={look}>
          {option.label}
        </Badge>
      )
    );
  };
  const payment = (order: CustomerOrder) => PAYMENT_STATES.find(({ value }) => value === order.payment)?.label ?? '—';
  const view = (order: CustomerOrder, look?: string) => (
    <IconButton
      icon="eye"

      label={`Переглянути №${order.id}`}
      href={`/orders/${order.id}`}
      className={look}
    />
  );

  // The widths keep the proportions of the design
  const columns: Column<CustomerOrder>[] = [
    {
      key: 'id',
      title: 'Номер',
      width: 109,
      className: 'pl-[21px]',
      cell: (order) => <b className="font-semibold">№{order.id}</b>,
    },
    { key: 'date', title: 'Дата', width: 107, cell: (order) => formatDate(order.date) },
    { key: 'status', title: 'Статус', width: 121, cell: (order) => status(order) },
    { key: 'payment', title: 'Оплата', width: 136, cell: payment },
    {
      key: 'total',
      title: 'Сума',
      width: 107,
      cell: (order) => <b className="whitespace-nowrap font-semibold">{formatPrice(order.total)}</b>,
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 72,
      align: 'right',
      className: 'pr-[19px]',
      cell: (order) => view(order),
    },
  ];

  return (
    <Card isTight title={`Замовлення (${orders.length})`} className={className}>
      <DataTable
        label="Замовлення покупця"
        columns={columns}
        rows={isFull ? orders : orders.slice(0, SHORT)}
        rowId={({ id }) => id}
        rowName={({ id }) => `№${id}`}
        rowHeight={54}
        className="max-lg:[&_li]:border-t max-lg:[&_li]:border-line max-lg:[&_ul]:gap-0"
        card={(order) => (
          <div className="customer-order flex items-center gap-2.5 py-3.5">
            <div className="flex min-w-0 grow flex-col gap-1">
              <p className="flex items-center gap-2 text-14 font-semibold leading-[23px]">
                №{order.id}
                {status(order, 'h-[23px] text-12.5')}
              </p>
              <p className="text-13 leading-[16px] text-ink-secondary">
                {formatDate(order.date)}, {payment(order).toLowerCase()}
              </p>
            </div>
            <b className="whitespace-nowrap text-14 font-semibold">{formatPrice(order.total)}</b>
            {view(order, '!size-10')}
          </div>
        )}
      />
      {!isFull && orders.length > SHORT && (
        <button
          type="button"
          onClick={() => setIsFull(true)}
          className="self-start text-13 font-medium leading-[16px] text-accent-text transition-opacity hover:opacity-70 max-lg:-mt-3 max-lg:text-14 max-lg:font-semibold"
        >
          Показати всі {plural(orders.length, ORDER_WORDS)}
        </button>
      )}
    </Card>
  );
}
