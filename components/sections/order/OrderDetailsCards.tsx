'use client';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import type { DeliveryOptions } from '@/lib/api/orders';
import { formatNumber, parseNumber } from '@/lib/format';
import { ttnLabel } from '@/lib/orderOptions';
import type { Buyer, Delivery, Order, Parcel } from '@/types/orders';
import { OrderField } from './OrderField';

/** Fields of the order page are 2px lower than in the other forms. */
const FIELDS = 'lg:[&_.field]:h-[38px]';
const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

export type BuyerErrors = Partial<Record<'name' | 'phone' | 'email', string>>;

type BuyerCardProps = {
  buyer: Buyer;
  errors: BuyerErrors;
  isEditing: boolean;
  onChange: (values: Partial<Buyer>) => void;
  className?: string;
};

export function OrderBuyerCard({ buyer, errors, isEditing, onChange, className }: BuyerCardProps) {
  if (!isEditing) {
    return (
      <Card title="Покупець" className={className}>
        <OrderField label="Ім’я та прізвище" value={buyer.name} />
        <OrderField label="Телефон" value={buyer.phone}>
          <a href={`tel:${buyer.phone.replace(/[^\d+]/g, '')}`} className="transition-colors hover:text-accent-text">
            {buyer.phone}
          </a>
        </OrderField>
        <OrderField label="E-mail" value={buyer.email} />
      </Card>
    );
  }
  return (
    <Card title="Покупець" className={`${className} ${FIELDS}`}>
      <TextField
        label="Ім’я та прізвище"
        autoComplete="off"
        value={buyer.name}
        error={errors.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <TextField
        label="Телефон"
        type="tel"
        autoComplete="off"
        value={buyer.phone}
        error={errors.phone}
        onChange={(event) => onChange({ phone: event.target.value })}
      />
      <TextField
        label="E-mail"
        type="email"
        autoComplete="off"
        value={buyer.email}
        error={errors.email}
        onChange={(event) => onChange({ email: event.target.value })}
      />
    </Card>
  );
}

type DeliveryCardProps = {
  delivery: Delivery;
  options: DeliveryOptions;
  error?: string;
  isEditing: boolean;
  onChange: (values: Partial<Delivery>) => void;
  className?: string;
};

export function OrderDeliveryCard({ delivery, options, error, isEditing, onChange, className }: DeliveryCardProps) {
  if (!isEditing) {
    return (
      <Card title="Доставка" className={className}>
        <OrderField label="Спосіб" value={delivery.method} />
        <OrderField label="Місто" value={delivery.city} />
        <OrderField label={delivery.addressLabel} value={delivery.address} />
      </Card>
    );
  }
  const isBranch = delivery.addressLabel === 'Відділення';
  // The current address may be missing in the directory.
  const branches = [...new Set([delivery.address, ...options.branches])].filter(Boolean);
  return (
    <Card title="Доставка" className={`${className} ${FIELDS}`}>
      <Select
        label="Спосіб"
        options={toOptions(options.methods)}
        value={delivery.method}
        onChange={(method) =>
          onChange({
            method,
            address: '',
            addressLabel: method === options.methods[0] ? 'Відділення' : 'Адреса',
          })
        }
      />
      <Select
        label="Місто"
        options={toOptions(options.cities)}
        value={delivery.city}
        onChange={(city) => onChange({ city, address: '' })}
      />
      {isBranch ? (
        <Select
          label="Відділення"
          placeholder="Виберіть відділення"
          options={toOptions(branches)}
          value={delivery.address}
          error={error}
          onChange={(address) => onChange({ address })}
        />
      ) : (
        <TextField
          label="Адреса"
          value={delivery.address}
          error={error}
          onChange={(event) => onChange({ address: event.target.value })}
        />
      )}
    </Card>
  );
}

type ParcelCardProps = {
  order: Order;
  isEditing: boolean;
  onChange: (values: Partial<Parcel>) => void;
  onCreateTtn: () => void;
  onRemoveTtn: () => void;
  onSticker: () => void;
  className?: string;
};

export function OrderParcelCard({
  order: { parcel, ttn },
  isEditing,
  onChange,
  onCreateTtn,
  onRemoveTtn,
  onSticker,
  className,
}: ParcelCardProps) {
  const fields = [
    { key: 'weight', label: 'Вага, кг', value: parcel.weight },
    { key: 'places', label: 'Місць', value: parcel.places },
    { key: 'size', label: 'Габарити, см', value: parcel.size },
    { key: 'value', label: 'Оголошена вартість, ₴', value: formatNumber(parcel.value) },
  ] as const;
  const note =
    ttn?.state === 'created'
      ? 'створено, ще не передано у відділення'
      : ttnLabel(ttn?.state ?? 'created').toLowerCase();

  return (
    <Card title="Посилка і ТТН" className={`${className} ${FIELDS}`}>
      <div className="grid grid-cols-2 gap-3.5 midlg:grid-cols-4 max-lg:gap-x-3">
        {fields.map(({ key, label, value }) =>
          isEditing ? (
            <TextField
              key={key}
              label={label}
              inputMode={key === 'size' ? undefined : 'decimal'}
              value={value}
              onChange={({ target }) => onChange({ [key]: key === 'value' ? parseNumber(target.value) : target.value })}
              className={key === 'size' || key === 'value' ? 'max-lg:col-span-2' : undefined}
            />
          ) : (
            <OrderField key={key} label={label} value={value} />
          ),
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-3.5">
        {ttn ? (
          <>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="flex items-center gap-2 text-14 font-semibold leading-[28px]">
                ТТН {ttn.number}
                <CopyButton look="box" text={ttn.number} label="Копіювати ТТН" message="ТТН скопійовано" />
              </p>
              <p className="text-12 leading-[16px] text-ink-secondary max-lg:text-13">Нова пошта: {note}</p>
            </div>
            <div className="flex gap-2 max-lg:w-full max-lg:gap-2.5 max-lg:[&>*]:flex-1">
              <Button variant="secondary" icon="print" onClick={onSticker}>
                Наклейка
              </Button>
              <Button variant="danger-outline" icon="trash" onClick={onRemoveTtn}>
                Видалити ТТН
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-ink-secondary max-lg:text-14 max-lg:leading-[17px]">ТТН ще не створено</p>
            <Button
              variant={isEditing ? 'muted' : 'primary'}
              icon="truck"
              disabled={isEditing}
              onClick={onCreateTtn}
              className="max-lg:w-full"
            >
              Створити ТТН
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
