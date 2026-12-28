'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { Button } from '@/components/ui/Button';
import { Card, DataRows } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { DateRangeFields } from '@/components/ui/DateRangeFields';
import { FieldFrame, TextField } from '@/components/ui/Field';
import { Switch } from '@/components/ui/Tabs';
import { Toggle } from '@/components/ui/Toggle';
import { useRecordForm } from '@/hooks/useRecordForm';
import { CUSTOMER_GROUPS } from '@/lib/customerOptions';
import { formatDate } from '@/lib/dates';
import { formatNumber, formatPrice, parseNumber } from '@/lib/format';
import { DISCOUNT_TYPES, generateCode, promoUsage } from '@/lib/promoCodeOptions';
import type { CustomerGroup } from '@/types/customers';
import type { PromoCode } from '@/types/promo-codes';

type PromoCodeEditorProps = {
  /** Without an id it is a new code. */
  code: PromoCode;
  takenCodes: string[];
};
type Errors = Partial<Record<'name' | 'discount' | 'groups', string>>;

function check({ name, discount, groups }: PromoCode, takenCodes: string[]): Errors {
  return {
    ...(takenCodes.includes(name.trim()) && { name: 'Такий промокод уже є' }),
    ...(!discount.value && { discount: 'Вкажіть розмір знижки' }),
    ...(discount.type === 'percent' && discount.value > 100 && { discount: 'Не більше ніж 100 %' }),
    ...(!groups.length && { groups: 'Виберіть хоча б одну групу' }),
  };
}

export function PromoCodeEditor({ code, takenCodes }: PromoCodeEditorProps) {
  const { id } = code;
  const state = useRecordForm(code);
  const { form, change } = state;
  const { discount, groups, usage } = form;
  const [isChecked, setIsChecked] = useState(false);
  const errors = isChecked ? check(form, takenCodes) : {};
  const hasAllGroups = groups.length === CUSTOMER_GROUPS.length;

  function save() {
    setIsChecked(true);
    const hasErrors = Object.keys(check(form, takenCodes)).length > 0;
    return state.save('Введіть код', (same) => ({ ...same, name: same.name.trim() }), hasErrors);
  }

  const toggleGroup = (group: CustomerGroup) =>
    change({ groups: groups.includes(group) ? groups.filter((item) => item !== group) : [...groups, group] });

  /** Number field: empty means «no limit». */
  const limit = (key: 'minSum' | 'limit' | 'perCustomer') => ({
    placeholder: 'Без обмежень',
    inputMode: 'numeric' as const,
    value: form[key] ? formatNumber(form[key]) : '',
    onChange: (event: { target: { value: string } }) => change({ [key]: parseNumber(event.target.value) }),
  });

  const toggle = (
    <Toggle isOn={form.isActive} onChange={(isActive) => change({ isActive })} ariaLabel="Статус промокоду" />
  );
  const checkboxText = 'text-13 leading-[16px] text-ink max-lg:text-14';

  return (
    <RecordPage
      hasMobileTitle={!id}
      list="/promo-codes"
      id={id || undefined}
      words={{
        create: 'Новий промокод',
        saved: 'Промокод збережено',
        removed: 'Промокод видалено',
        remove: 'Видалити промокод?',
      }}
      removeText="У старих замовленнях знижка залишиться."
      state={state}
      onSave={save}
    >
      <div className="promo-code-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <Card isTight title="Промокод" className="order-2 xl:order-none">
            <div className="flex items-start gap-3.5 max-lg:flex-col max-lg:items-stretch">
              <TextField
                label="Код"
                placeholder="Наприклад, WINTER10"
                autoComplete="off"
                value={form.name}
                error={state.nameError ?? errors.name}
                onChange={(event) => change({ name: event.target.value.toUpperCase().replace(/\s/g, '') })}
                className="grow"
              />
              {!id && (
                <Button
                  variant="secondary"
                  onClick={() => change({ name: generateCode(takenCodes) })}
                  className="lg:mt-[21px] lg:h-10"
                >
                  <Icon name="refresh" size={16} className="lg:hidden" />
                  Згенерувати
                </Button>
              )}
            </div>
            <TextField
              label="Опис"
              placeholder="Для чого цей промокод"
              value={form.description}
              onChange={(event) => change({ description: event.target.value })}
            />
          </Card>
          <Card isTight title="Знижка" className="order-3 xl:order-none">
            <div className="grid items-start gap-3.5 lg:grid-cols-2">
              <FieldFrame label="Тип знижки">
                <Switch
                  label="Тип знижки"
                  tabs={DISCOUNT_TYPES}
                  value={discount.type}
                  onChange={(type) => change({ discount: { ...discount, type } })}
                  className="max-lg:h-11 max-lg:[&_button]:text-14"
                />
              </FieldFrame>
              <TextField
                label="Розмір знижки"
                placeholder="0"
                inputMode="numeric"
                unit={DISCOUNT_TYPES.find(({ value }) => value === discount.type)?.unit}
                value={discount.value ? formatNumber(discount.value) : ''}
                error={errors.discount}
                onChange={(event) => change({ discount: { ...discount, value: parseNumber(event.target.value) } })}
              />
            </div>
          </Card>
          <Card isTight title="Умови" className="order-5 xl:order-none">
            <DateRangeFields
              title="Період дії"
              value={{ from: form.from, to: form.to }}
              onChange={({ from, to }) => change({ from, to })}
            />
            <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-3 max-lg:gap-x-3">
              <TextField
                label="Мінімальна сума замовлення"
                unit="₴"
                {...limit('minSum')}
                className="max-lg:col-span-2"
              />
              <TextField label="Кількість використань" {...limit('limit')} className="[&>label]:whitespace-nowrap" />
              <TextField label="На одного покупця" {...limit('perCustomer')} />
            </div>
            <p className="text-12.5 leading-[15px] text-ink-secondary max-lg:text-13 max-lg:leading-[16px]">
              Якщо поле порожнє, обмеження не діє.
            </p>
          </Card>
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          {/* On a phone the switch stands next to the heading */}
          <Card
            isTight
            title="Статус"
            aside={<div className="lg:hidden">{toggle}</div>}
            className="order-1 xl:order-none max-lg:pb-[17px] max-lg:[&>div:last-child]:hidden"
          >
            <div className="flex h-5 items-center justify-between">
              <span>{form.isActive ? 'Увімкнено' : 'Вимкнено'}</span>
              {toggle}
            </div>
          </Card>
          <Card isTight title="Група" className="order-4 xl:order-none">
            <div className="flex flex-col items-start gap-3 max-lg:gap-3.5">
              <Checkbox
                checked={hasAllGroups}
                isMixed={groups.length > 0 && !hasAllGroups}
                onChange={() => change({ groups: hasAllGroups ? [] : CUSTOMER_GROUPS.map(({ value }) => value) })}
                className="gap-[9px] max-lg:gap-2.5"
              >
                <span className={checkboxText}>Усі</span>
              </Checkbox>
              {CUSTOMER_GROUPS.map(({ value, label }) => (
                <Checkbox
                  key={value}
                  checked={groups.includes(value)}
                  onChange={() => toggleGroup(value)}
                  className="ml-[26px] gap-[9px] max-lg:ml-[30px] max-lg:gap-2.5"
                >
                  <span className={checkboxText}>{label}</span>
                </Checkbox>
              ))}
              {errors.groups && (
                <p role="alert" className="text-12 font-medium leading-[15px] text-danger">
                  {errors.groups}
                </p>
              )}
            </div>
          </Card>
          {id && (
            <Card isTight title="Використання" className="order-6 xl:order-none lg:[&_.data-rows]:gap-3.5">
              <DataRows
                rows={[
                  { label: 'Використано', value: promoUsage(form) },
                  { label: 'Сума знижок', value: formatPrice(usage.discounts) },
                  { label: 'Замовлень на суму', value: formatPrice(usage.orders) },
                  { label: 'Останнє використання', value: usage.lastAt ? formatDate(usage.lastAt) : '—' },
                ]}
              />
            </Card>
          )}
        </div>
      </div>
    </RecordPage>
  );
}
