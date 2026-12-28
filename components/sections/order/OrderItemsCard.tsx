'use client';

import { useState } from 'react';
import { OrderItemCard } from '@/components/cards/OrderItemCard';
import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FIELD_BOX, FIELD_TEXT, TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { Stepper } from '@/components/ui/Stepper';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { formatNumber, formatPrice, parseNumber } from '@/lib/format';
import type { OrderItem } from '@/types/orders';

const HEAD = 'px-2.5 text-12 font-semibold text-ink-medium';

type OrderItemsCardProps = {
  items: OrderItem[];
  total: number;
  /** «за тарифом НП», «безкоштовно». */
  deliveryPrice: string;
  isEditing: boolean;
  onChange: (items: OrderItem[]) => void;
  onAdd: () => void;
  className?: string;
};

export function OrderItemsCard({
  items,
  total,
  deliveryPrice,
  isEditing,
  onChange,
  onAdd,
  className,
}: OrderItemsCardProps) {
  const patch = (id: string, values: Partial<OrderItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...values } : item)));
  const remove = (id: string) => onChange(items.filter((item) => item.id !== id));

  const totals = (
    <dl className="flex w-full flex-col gap-[9px] leading-[18px] lg:w-[320px] max-lg:gap-2 max-lg:text-14 max-lg:leading-[17px]">
      <div className="flex justify-between gap-3">
        <dt className="text-ink-secondary">Товари</dt>
        <dd className="font-medium">{formatPrice(total)}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-ink-secondary">Доставка</dt>
        <dd className="font-medium">{deliveryPrice}</dd>
      </div>
      <div className="flex justify-between gap-3 text-15 font-bold leading-[20px]">
        <dt className="max-lg:text-14 max-lg:font-normal max-lg:text-ink-secondary">Разом</dt>
        <dd className="max-lg:text-17">{formatPrice(total)}</dd>
      </div>
    </dl>
  );

  return (
    <Card
      isFlush
      title="Товари"
      aside={
        isEditing && (
          <Button variant="secondary" icon="plus" onClick={onAdd} className="max-lg:hidden">
            Додати товар
          </Button>
        )
      }
      className={className}
    >
      <table className="mt-3.5 w-full table-fixed text-left max-lg:hidden">
        <caption className="sr-only">Товари замовлення</caption>
        <colgroup>
          <col />
          <col className={isEditing ? 'w-[130px] xl:w-[150px]' : 'w-[120px] xl:w-[150px]'} />
          <col className={isEditing ? 'w-[124px] xl:w-[150px]' : 'w-[80px] xl:w-[140px]'} />
          <col className={isEditing ? 'w-[100px] xl:w-[140px]' : 'w-[130px] xl:w-[150px]'} />
          {isEditing && <col className="w-[60px] xl:w-[74px]" />}
        </colgroup>
        <thead>
          <tr className="h-[39px] border-y border-line bg-surface-table">
            <th className={cn(HEAD, 'pl-5')}>Товар</th>
            <th className={cn(HEAD, !isEditing && 'text-right')}>{isEditing ? 'Ціна, ₴' : 'Ціна'}</th>
            <th className={cn(HEAD, !isEditing && 'text-right')}>К-сть</th>
            <th className={cn(HEAD, 'text-right', !isEditing && 'pr-5')}>Сума</th>
            {isEditing && (
              <th>
                <span className="sr-only">Дії</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="h-[69px] border-b border-line">
              <td className="py-2 pl-5 pr-2.5">
                <div className="flex items-center gap-3">
                  <ProductPhoto photo={item.photo} />
                  <div className="min-w-0">
                    <p className="font-medium leading-[17px]">{item.name}</p>
                    <p className="text-11.5 leading-[18px] text-ink-secondary">Код: {item.code}</p>
                  </div>
                </div>
              </td>
              <td className={cn('px-2.5', !isEditing && 'text-right')}>
                {isEditing ? (
                  <PriceField item={item} onChange={(price) => patch(item.id, { price })} />
                ) : (
                  formatPrice(item.price)
                )}
              </td>
              <td className={cn('px-2.5', !isEditing && 'text-right')}>
                {isEditing ? (
                  <Stepper
                    value={item.count}
                    label={`Кількість: ${item.name}`}
                    onChange={(count) => patch(item.id, { count })}
                  />
                ) : (
                  item.count
                )}
              </td>
              <td className={cn('whitespace-nowrap px-2.5 text-right font-semibold', !isEditing && 'pr-5')}>
                {formatPrice(item.price * item.count)}
              </td>
              {isEditing && (
                <td className="pr-2.5 text-right">
                  <button
                    type="button"
                    aria-label={`${TEXT.remove}: ${item.name}`}
                    title={TEXT.remove}
                    onClick={() => remove(item.id)}
                    className="inline-flex size-9 items-center justify-center rounded-8 text-ink-medium transition-colors hover:text-danger"
                  >
                    <Icon name="trash" size={17} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && <p className="px-5 pt-4 text-ink-secondary max-lg:px-4">Додайте хоча б один товар</p>}
      <div className="flex items-start gap-6 px-5 pb-5 pt-[18px] max-lg:hidden">
        {isEditing && <PromoCode />}
        <div className="ml-auto">{totals}</div>
      </div>

      <div className="flex flex-col px-4 pb-4 pt-3.5 lg:hidden">
        {items.map((item) =>
          isEditing ? (
            <div key={item.id} className="flex flex-col gap-2.5 border-t border-line py-3">
              <div className="flex gap-3">
                <ProductPhoto photo={item.photo} />
                <div className="min-w-0 grow">
                  <p className="text-14 font-medium leading-[17px]">{item.name}</p>
                  <p className="pt-0.5 text-12 leading-[17px] text-ink-medium">Код: {item.code}</p>
                </div>
                <IconButton
                  icon="trash"
                  tone="danger"
                  label={`${TEXT.remove}: ${item.name}`}
                  onClick={() => remove(item.id)}
                  className="!size-10"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <PriceField item={item} onChange={(price) => patch(item.id, { price })} />
                <Stepper
                  value={item.count}
                  label={`Кількість: ${item.name}`}
                  onChange={(count) => patch(item.id, { count })}
                />
                <span className="grow text-right text-15 font-bold">{formatPrice(item.price * item.count)}</span>
              </div>
            </div>
          ) : (
            <OrderItemCard key={item.id} item={item} />
          ),
        )}
        {isEditing && (
          <>
            <Button variant="secondary" icon="plus" onClick={onAdd}>
              Додати товар
            </Button>
            <div className="pt-3.5">
              <PromoCode />
            </div>
          </>
        )}
        <div className={cn('border-t border-line pt-3.5', isEditing && 'mt-3.5')}>{totals}</div>
      </div>
    </Card>
  );
}

function PriceField({ item, onChange }: { item: OrderItem; onChange: (price: number) => void }) {
  return (
    <span className={cn(FIELD_BOX, '!w-[104px] shrink-0 lg:!h-[38px]')} data-invalid={!item.price}>
      <input
        inputMode="numeric"
        aria-label={`Ціна: ${item.name}`}
        value={formatNumber(item.price)}
        onChange={(event) => onChange(parseNumber(event.target.value))}
        className={FIELD_TEXT}
      />
    </span>
  );
}

function PromoCode() {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        // STUB: there is no list of promo codes yet. BACKEND: check the code and return the discount.
        setError(code.trim() ? 'Промокод не знайдено' : 'Введіть код');
      }}
      className="promo-code flex items-end gap-2 max-lg:items-start"
    >
      <TextField
        label="Промокод"
        placeholder="Введіть код"
        value={code}
        error={error}
        onChange={(event) => {
          setCode(event.target.value);
          setError(undefined);
        }}
        className="lg:w-[170px] max-lg:grow lg:[&_.field]:h-[38px]"
      />
      <Button
        type="submit"
        variant="secondary"
        className={cn('max-lg:mt-[21px] max-lg:w-[120px]', error && 'lg:mb-[21px]')}
      >
        {TEXT.apply}
      </Button>
    </form>
  );
}
