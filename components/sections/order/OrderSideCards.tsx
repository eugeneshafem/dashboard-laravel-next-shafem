'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { StatusOption } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, DataRows } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { FIELD_BOX, FIELD_TEXT } from '@/components/ui/Field';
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

type CommentsCardProps = { order: Order; onAdd: (text: string) => void; className?: string };

export function OrderCommentsCard({ order, onAdd, className }: CommentsCardProps) {
  const [text, setText] = useState('');
  return (
    <Card title="Коментарі" className={className}>
      {order.buyerComment && (
        <div className="flex gap-2.5 rounded-9 border border-draft-line bg-draft-bg px-3.5 py-3">
          <Icon name="comment" size={17} stroke={1.345} className="text-draft" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-12 font-semibold leading-[18px] text-draft max-lg:text-13">Коментар покупця</p>
            <p className="text-13.5 font-medium leading-140 max-lg:text-14 max-lg:font-normal max-lg:leading-[17px]">
              {order.buyerComment}
            </p>
          </div>
        </div>
      )}
      <p className="text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13 max-lg:font-normal">
        Коментарі менеджерів, покупець їх не бачить
      </p>
      <div className="-mt-2 flex flex-col gap-2 max-lg:mt-0 max-lg:gap-3.5">
        {order.comments.map((comment) => (
          <div
            key={comment.id}
            className="flex flex-col gap-[7px] rounded-9 border border-line p-3 max-lg:gap-1 max-lg:py-[13px]"
          >
            <p className="text-12.5 font-semibold leading-[16px] max-lg:text-14">{comment.author}</p>
            <p className="leading-140 [overflow-wrap:anywhere] max-lg:text-14 max-lg:leading-[17px]">{comment.text}</p>
            <p className="text-11.5 leading-[14px] text-ink-secondary max-lg:text-12">{formatMoment(comment.at)}</p>
          </div>
        ))}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            onAdd(text.trim());
            setText('');
          }}
          className="flex gap-2 print:hidden"
        >
          <span className={FIELD_BOX}>
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Напишіть коментар…"
              aria-label="Коментар менеджера"
              className={FIELD_TEXT}
            />
          </span>
          <button
            type="submit"
            aria-label="Надіслати коментар"
            className="fill flex size-10 shrink-0 items-center justify-center rounded-8 bg-accent text-white [--fill:theme(colors.accent.hover)] max-lg:size-11"
          >
            <Icon name="send" />
          </button>
        </form>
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
