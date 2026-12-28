'use client';

import type { StatusOption } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, DataRows } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/cn';
import { formatMoment } from '@/lib/dates';
import { formatPrice } from '@/lib/format';
import type { HistoryEvent, Order } from '@/types/orders';
import { OrderField } from './OrderField';

type StatusCardProps = {
  options: StatusOption[];
  value: string;
  onChange: (value: string) => void;
  isNotified: boolean;
  onNotify: (isNotified: boolean) => void;
  className?: string;
};

export function OrderStatusCard({ options, value, onChange, isNotified, onNotify, className }: StatusCardProps) {
  return (
    <Card title="Статус замовлення" className={cn('lg:[&_.field]:h-[38px]', className)}>
      <div className="-mt-0.5 flex flex-col gap-3.5 max-lg:mt-0">
        <Select ariaLabel="Статус замовлення" options={options} value={value} onChange={onChange} />
        <Checkbox checked={isNotified} onChange={(event) => onNotify(event.target.checked)} className="gap-2.5">
          <span className="text-13 text-ink max-lg:text-14">Повідомити покупця про зміну статусу</span>
        </Checkbox>
      </div>
    </Card>
  );
}

type PaymentCardProps = {
  order: Order;
  methods: string[];
  isEditing: boolean;
  onMethod: (method: string) => void;
  onSendLink: () => void;
  onMarkPaid: () => void;
  onRefund: () => void;
  className?: string;
};

export function OrderPaymentCard({
  order: { payment, total },
  methods,
  isEditing,
  onMethod,
  onSendLink,
  onMarkPaid,
  onRefund,
  className,
}: PaymentCardProps) {
  const method = payment.fullMethod ?? payment.method;
  if (payment.paidAt) {
    return (
      <Card title="Оплата" className={className}>
        <DataRows
          rows={[
            { label: 'Спосіб', value: method },
            { label: 'Оплачено', value: formatMoment(payment.paidAt) },
            { label: 'Сума', value: <b className="font-semibold">{formatPrice(total)}</b> },
          ]}
        />
        {payment.state === 'paid' && (
          <Button
            variant="secondary"
            icon="refund"
            onClick={onRefund}
            className="lg:self-start max-lg:w-full print:hidden"
          >
            Повернути кошти
          </Button>
        )}
      </Card>
    );
  }
  return (
    <Card title="Оплата" className={cn('lg:[&_.field]:h-[38px]', className)}>
      {isEditing ? (
        <Select
          label="Спосіб оплати"
          options={methods.map((value) => ({ value, label: value }))}
          value={payment.method}
          onChange={onMethod}
        />
      ) : (
        <OrderField label="Спосіб оплати" value={method} />
      )}
      <DataRows rows={[{ label: 'До сплати', value: <b className="font-semibold">{formatPrice(total)}</b> }]} />
      <div className="flex flex-col gap-2 max-lg:gap-3.5 print:hidden">
        <Button variant="secondary" icon="link" onClick={onSendLink}>
          Надіслати посилання на оплату
        </Button>
        <Button variant="secondary" onClick={onMarkPaid}>
          Позначити як оплачене
        </Button>
      </div>
    </Card>
  );
}

export function OrderAboutCard({ order: { buyer, source, device }, className }: { order: Order; className?: string }) {
  return (
    <Card title="Про покупця" className={className}>
      <DataRows
        rows={[
          { label: 'Замовлень', value: buyer.orders },
          { label: 'На суму', value: formatPrice(buyer.total) },
          { label: 'Джерело', value: source },
          { label: 'Пристрій', value: device },
        ]}
      />
    </Card>
  );
}

export function OrderHistoryCard({ events, className }: { events: HistoryEvent[]; className?: string }) {
  return (
    <Card title="Історія змін" className={className}>
      <ol className="flex flex-col gap-3.5">
        {events.map((event, index) => (
          <li key={event.id} className="flex gap-3 max-lg:gap-2.5">
            <span className={cn('mt-[5px] size-2 shrink-0 rounded-full', index ? 'bg-line-check' : 'bg-accent')} />
            <div className="min-w-0">
              <p className="font-medium leading-[18px] max-lg:text-14">{event.title}</p>
              <p className="text-11.5 leading-[17px] text-ink-secondary max-lg:text-12">
                {[formatMoment(event.at), event.author].filter(Boolean).join(', ')}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
