'use client';

import { useState, type ReactNode } from 'react';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { Card, DataRows } from '@/components/ui/Card';
import { TextArea, TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Tabs';
import { useRecordForm } from '@/hooks/useRecordForm';
import type { DeliveryOptions } from '@/lib/api/orders';
import { CUSTOMER_GROUPS, customerTitle } from '@/lib/customerOptions';
import { formatDate } from '@/lib/dates';
import { formatPrice } from '@/lib/format';
import { isEmail } from '@/lib/validate';
import type { Customer } from '@/types/customers';

type Form = Customer & {
  /** Heading of the page, made from the other fields. */
  name: string;
  password: string;
  repeat: string;
};
type Errors = Partial<Record<'phone' | 'email' | 'repeat', string>>;

function check({ phone, email, password, repeat }: Form): Errors {
  const digits = phone.replace(/\D/g, '').length;
  return {
    ...(!phone.trim() && !email.trim() && { phone: 'Вкажіть телефон або e-mail' }),
    ...(digits > 0 && digits < 12 && { phone: 'Вкажіть телефон повністю' }),
    ...(email.trim() && !isEmail(email) && { email: 'Перевірте e-mail' }),
    ...(password !== repeat && { repeat: 'Паролі не збігаються' }),
  };
}

const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

type CustomerEditorProps = {
  /** Without an id it is a new customer. */
  customer: Customer;
  /** Date of the last order. */
  lastOrder?: string;
  delivery: DeliveryOptions;
  /** Block with the orders. */
  orders?: ReactNode;
};

export function CustomerEditor({ customer, lastOrder, delivery, orders }: CustomerEditorProps) {
  const { id } = customer;
  const state = useRecordForm<Form>({ ...customer, name: customerTitle(customer), password: '', repeat: '' });
  const { form } = state;
  const [isChecked, setIsChecked] = useState(false);
  const errors = isChecked ? check(form) : {};
  const change = (values: Partial<Form>) => state.change({ ...values, name: customerTitle({ ...form, ...values }) });

  /** Props of a text field. */
  const field = (
    key: 'firstName' | 'lastName' | 'phone' | 'email' | 'company' | 'address' | 'password' | 'repeat',
  ) => ({
    value: form[key],
    autoComplete: key === 'password' || key === 'repeat' ? 'new-password' : 'off',
    onChange: (event: { target: { value: string } }) => change({ [key]: event.target.value }),
  });
  // The saved branch may be missing in the directory
  const branches = [...new Set([form.branch, ...delivery.branches])].filter(Boolean);

  function save() {
    setIsChecked(true);
    const isValid = Object.keys(check(form)).length === 0;
    // BACKEND: the password goes to the server and is never sent back
    const isSaved = state.save('', (same) => ({ ...same, password: '', repeat: '' }), !isValid);
    if (isSaved) setIsChecked(false);
    return isSaved;
  }

  return (
    <RecordPage
      hasMobileTitle={!id}
      list="/customers"
      id={id || undefined}
      words={{
        create: 'Новий покупець',
        saved: 'Покупця збережено',
        removed: 'Покупця видалено',
        remove: 'Видалити покупця?',
      }}
      removeText="Його замовлення залишаться в таблиці замовлень."
      state={state}
      onSave={save}
    >
      <div className="customer-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <Card isTight title="Дані покупця" className="order-2 xl:order-none">
            <div className="grid gap-3.5 lg:grid-cols-2">
              <TextField label="Ім’я" placeholder="Наприклад, Олена" {...field('firstName')} />
              <TextField label="Прізвище" placeholder="Наприклад, Бондар" {...field('lastName')} />
              <TextField label="Телефон" type="tel" placeholder="+380" error={errors.phone} {...field('phone')} />
              <TextField
                label="E-mail"
                type="email"
                placeholder="name@example.com"
                error={errors.email}
                {...field('email')}
              />
              <TextField
                label="Компанія"
                placeholder="Назва компанії"
                className="lg:col-span-2"
                {...field('company')}
              />
            </div>
          </Card>
          <Card isTight title="Адреса доставки" className="order-3 xl:order-none">
            <div className="grid gap-3.5 lg:grid-cols-3">
              <Select
                label="Місто"
                placeholder="Виберіть місто"
                sheetTitle="Місто"
                options={toOptions(delivery.cities)}
                value={form.city}
                onChange={(city) => change({ city, branch: '' })}
              />
              <Select
                label="Відділення"
                placeholder="Виберіть відділення"
                sheetTitle="Відділення"
                options={toOptions(branches)}
                value={form.branch}
                onChange={(branch) => change({ branch })}
              />
              <TextField label="Адреса" placeholder="Вулиця, будинок, квартира" {...field('address')} />
            </div>
          </Card>
          {orders}
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          <Card isTight title="Група" className="order-1 xl:order-none">
            <Switch
              label="Група"
              tabs={CUSTOMER_GROUPS}
              value={form.group}
              onChange={(group) => change({ group })}
              className="max-lg:h-11 max-lg:[&_button]:text-14"
            />
          </Card>
          <Card isTight title="Пароль" className="order-5 xl:order-none">
            <TextField
              label={id ? 'Новий пароль' : 'Пароль'}
              type="password"
              placeholder={id ? 'Введіть новий пароль' : 'Введіть пароль'}
              {...field('password')}
            />
            <TextField
              label="Повторіть пароль"
              type="password"
              placeholder="Введіть ще раз"
              error={errors.repeat}
              {...field('repeat')}
            />
          </Card>
          <Card isTight title="Додатковий коментар" className="order-6 xl:order-none">
            <TextArea
              aria-label="Додатковий коментар"
              placeholder="Введіть коментар"
              value={form.comment}
              onChange={(event) => change({ comment: event.target.value })}
              className="max-lg:[&_textarea]:h-[92px] max-lg:[&_textarea]:leading-[18px]"
            />
          </Card>
          {id && (
            <Card isTight title="Про покупця" className="order-7 xl:order-none lg:[&_.data-rows]:gap-3.5">
              <DataRows
                rows={[
                  { label: 'Замовлень', value: customer.orders },
                  { label: 'На суму', value: formatPrice(customer.total) },
                  {
                    label: 'Середній чек',
                    value: customer.orders ? formatPrice(Math.round(customer.total / customer.orders)) : '—',
                  },
                  { label: 'Останнє замовлення', value: lastOrder ? formatDate(lastOrder) : '—' },
                  { label: 'Реєстрація', value: formatDate(customer.registeredAt) },
                ]}
              />
            </Card>
          )}
        </div>
      </div>
    </RecordPage>
  );
}
