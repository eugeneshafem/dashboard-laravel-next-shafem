'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { MobileCard } from '@/components/ui/MobileCard';
import { StateBadge } from '@/components/ui/StateBadge';
import { BATCH_ORDER_STATES } from '@/lib/batchOptions';
import { formatDay, formatMoment, formatTime } from '@/lib/dates';
import { ttnLabel } from '@/lib/orderOptions';
import type { BatchOrder } from '@/types/batches';
import type { Column } from '@/types/table';

const EMPTY = '—';

type BatchOrdersProps = {
  orders: BatchOrder[];
  /** Orders that have a page. */
  linkedIds: string[];
};

export function BatchOrders({ orders, linkedIds }: BatchOrdersProps) {
  const name = ({ id }: BatchOrder) =>
    linkedIds.includes(id) ? (
      <Link href={`/orders/${id}`} className="transition-colors hover:text-accent-text">
        №{id}
      </Link>
    ) : (
      `№${id}`
    );
  const copy = (number: string, look: 'box' | 'icon') => (
    <CopyButton look={look} text={number} label={`Копіювати ТТН ${number}`} message="ТТН скопійовано" />
  );
  const parcel = (order: BatchOrder) => (order.parcel ? ttnLabel(order.parcel) : EMPTY);

  const columns: Column<BatchOrder>[] = [
    {
      key: 'id',
      title: 'Замовлення',
      width: 130,
      className: 'pl-5',
      cell: (order) => <span className="font-semibold">{name(order)}</span>,
    },
    { key: 'buyer', title: 'Покупець', width: 190, cell: ({ buyer }) => buyer },
    { key: 'state', title: 'ТТН', width: 130, cell: ({ state }) => <StateBadge state={BATCH_ORDER_STATES[state]} /> },
    {
      key: 'number',
      title: 'Номер ТТН',
      width: 180,
      cell: ({ number }) =>
        number ? (
          <span className="flex items-center gap-2">
            {number}
            {copy(number, 'box')}
          </span>
        ) : (
          EMPTY
        ),
    },
    { key: 'parcel', title: 'Посилка', width: 130, cell: parcel },
    { key: 'attempts', title: 'Спроб', width: 90, cell: ({ attempts }) => attempts },
    {
      key: 'error',
      title: 'Помилка',
      width: 354,
      cell: ({ error }) => (error ? <span className="font-medium text-danger">{error}</span> : EMPTY),
    },
    {
      key: 'processedAt',
      title: 'Оброблено',
      width: 170,
      cell: ({ processedAt }) =>
        processedAt ? <TwoLines title={formatDay(processedAt)} note={formatTime(processedAt)} /> : EMPTY,
    },
  ];

  return (
    <Card isFlush title="Замовлення пакета">
      <DataTable
        isFlush
        label="Замовлення пакета"
        columns={columns}
        rows={orders}
        rowId={({ id }) => id}
        rowName={({ id }) => `№${id}`}
        className="lg:mt-[18px]"
        card={(order) => (
          <MobileCard
            title={`№${order.id}`}
            heading={name(order)}
            status={<StateBadge state={BATCH_ORDER_STATES[order.state]} />}
            note={order.processedAt && formatMoment(order.processedAt, ', ')}
            rows={[
              { label: 'Покупець', value: order.buyer },
              {
                label: 'Номер ТТН',
                value: order.number ? (
                  <span className="flex items-center gap-2">
                    {order.number}
                    {copy(order.number, 'icon')}
                  </span>
                ) : (
                  EMPTY
                ),
              },
              { label: 'Посилка', value: parcel(order) },
              { label: 'Спроб', value: order.attempts },
            ]}
            details={
              order.error && (
                <div className="flex flex-col gap-1 border-t border-line py-2.5">
                  <p className="text-13 leading-[16px] text-ink-secondary">Помилка</p>
                  <p className="text-14 font-medium leading-[17px] text-danger">{order.error}</p>
                </div>
              )
            }
            className="!rounded-10 !p-3"
          />
        )}
      />
    </Card>
  );
}
