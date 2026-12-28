'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { DragHandle } from '@/components/ui/DragHandle';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { PickerField, PickerSheet, type PickerOption } from '@/components/ui/Picker';
import { TEXT } from '@/config/texts';
import { useDragSort } from '@/hooks/useDragSort';
import { moveTo, patchItem } from '@/lib/list';
import { formatTyped } from '@/lib/productForm';
import type { ProductOption } from '@/types/attributes';
import type { OptionRow } from '@/types/product-form';
import { ROW_TRASH, sortUsedLast } from './rows';

type ProductOptionsCardProps = {
  rows: OptionRow[];
  onChange: (rows: OptionRow[]) => void;
  options: ProductOption[];
  onAddValue: (optionId: string, name: string) => string;
  className?: string;
};

const GRID =
  'lg:grid lg:grid-cols-[16px_minmax(90px,220px)_minmax(0,1fr)_minmax(90px,120px)_minmax(80px,110px)_minmax(66px,90px)_32px] lg:items-center lg:gap-x-2.5';
/** On a computer the captions are in the head of the table. */
const FIELD = 'lg:[&>label]:sr-only';

export function ProductOptionsCard({ rows, onChange, options, onAddValue, className }: ProductOptionsCardProps) {
  const sort = useDragSort((id, overId) => onChange(moveTo(rows, id, overId)));
  /** Values ticked for the option that is being added. */
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [step, setStep] = useState<'closed' | 'option' | 'values'>('closed');
  const [picked, setPicked] = useState<string>();

  // The first panel reports its closing when the second one is already open
  const closeStep = (closed: 'option' | 'values') => setStep((current) => (current === closed ? 'closed' : current));

  const find = (id?: string) => options.find((option) => option.id === id);
  const used = new Set(rows.filter(({ valueId }) => valueId).map(({ optionId }) => optionId));
  const optionList = sortUsedLast(options.map(({ id, name }) => ({ value: id, label: name.uk, isUsed: used.has(id) })));
  const createOption = { label: 'Створити опцію', href: '/products/options/new' };
  const draft = rows.find(({ valueId }) => !valueId);

  const valuesOf = (id?: string, ownValue?: string): PickerOption[] =>
    find(id)?.values.map(({ id: value, name, color }) => ({
      value,
      label: name.uk,
      dotColor: color,
      isUsed: value !== ownValue && rows.some((row) => row.optionId === id && row.valueId === value),
    })) ?? [];

  function toggle(id: string) {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  }

  /** Every ticked value becomes a row, the first one is the default. */
  function addChosen(optionId?: string) {
    const option = find(optionId);
    if (!option) return;
    const added = option.values
      .filter(({ id }) => chosen.has(id))
      .map(({ id }, index): OptionRow => ({
        id: `${Date.now()}-${id}`,
        optionId,
        valueId: id,
        priceChange: '0',
        stock: '0',
        isDefault: index === 0,
      }));
    onChange([...rows.filter(({ valueId }) => valueId), ...added]);
    setChosen(new Set());
    setStep('closed');
  }

  const createValue = (optionId?: string) => ({
    label: 'Додати нове значення',
    onAdd: (name: string) => {
      if (optionId) setChosen(new Set([...chosen, onAddValue(optionId, name)]));
    },
  });

  return (
    <Card isTight title="Опції" className={className}>
      {rows.length > 0 ? (
        <div className="flex flex-col gap-2 max-lg:gap-3.5">
          <div className={`text-12 font-medium leading-[15px] text-ink-medium max-lg:hidden ${GRID}`}>
            <span className="col-start-2">Опція</span>
            <span>Значення</span>
            <span>Зміна ціни</span>
            <span>Залишок</span>
            <span className="whitespace-nowrap">За замовч.</span>
          </div>
          <ul data-sort-list className="flex flex-col gap-2 max-lg:gap-3.5">
            {rows.map(({ id, optionId, valueId, priceChange, stock, isDefault }, index) => {
              const option = find(optionId);
              const isFirst = rows[index - 1]?.optionId !== optionId;
              const name = `${option?.name.uk ?? 'опція'} ${option?.values.find((item) => item.id === valueId)?.name.uk ?? ''}`;
              const isDraft = !valueId;
              return (
                <li key={id} {...sort.rowProps(id)}>
                  {isFirst && option && (
                    <h3 className="mb-3.5 text-14 font-semibold leading-[17px] lg:hidden">{option.name.uk}</h3>
                  )}
                  <div
                    className={`max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-2.5 max-lg:rounded-10 max-lg:border max-lg:border-line max-lg:p-3 ${GRID}`}
                  >
                    <DragHandle name={name} {...sort.handleProps(id)} />
                    {isDraft ? (
                      <PickerField
                        hasSearch
                        label="Опція"
                        placeholder="Виберіть опцію"
                        options={optionList}
                        value={optionId}
                        onSelect={(next) => {
                          setChosen(new Set());
                          onChange(patchItem(rows, id, { optionId: next }));
                        }}
                        create={createOption}
                        menuClassName="w-[320px]"
                        className="max-lg:!w-[calc(100%-26px)]"
                      />
                    ) : (
                      <span className="font-medium leading-[16px] max-lg:hidden">{isFirst && option?.name.uk}</span>
                    )}
                    <div className="min-w-0 max-lg:w-[calc(100%-80px)]">
                      {isDraft ? (
                        <PickerField
                          label={option?.name.uk ?? 'Значення'}
                          placeholder={option ? 'Виберіть значення' : 'Спочатку виберіть опцію'}
                          caption={chosen.size ? `Вибрано: ${chosen.size}` : undefined}
                          disabled={!option}
                          options={valuesOf(optionId)}
                          chosen={chosen}
                          onSelect={toggle}
                          onDone={() => addChosen(optionId)}
                          create={createValue(optionId)}
                          menuClassName="w-[300px]"
                        />
                      ) : (
                        <PickerField
                          label={option?.name.uk ?? 'Значення'}
                          placeholder="Виберіть значення"
                          options={valuesOf(optionId, valueId)}
                          value={valueId}
                          onSelect={(next) => onChange(patchItem(rows, id, { valueId: next }))}
                        />
                      )}
                    </div>
                    <TextField
                      isSmall
                      label="Зміна ціни"
                      unit="₴"
                      inputMode="tel"
                      disabled={isDraft}
                      placeholder="0"
                      value={formatTyped(priceChange)}
                      onChange={(event) =>
                        onChange(
                          patchItem(rows, id, { priceChange: event.target.value.replace(/[^\d+-]/g, '').slice(0, 9) }),
                        )
                      }
                      onBlur={() => {
                        if (/^[1-9]/.test(priceChange))
                          onChange(patchItem(rows, id, { priceChange: `+${priceChange}` }));
                      }}
                      className={`max-lg:order-2 max-lg:w-[calc(50%-5px)] ${FIELD}`}
                    />
                    <TextField
                      isSmall
                      label="Залишок"
                      unit="шт."
                      inputMode="numeric"
                      disabled={isDraft}
                      placeholder="0"
                      value={stock}
                      onChange={(event) =>
                        onChange(patchItem(rows, id, { stock: event.target.value.replace(/\D/g, '').slice(0, 6) }))
                      }
                      className={`max-lg:order-2 max-lg:w-[calc(50%-5px)] ${FIELD}`}
                    />
                    <Checkbox
                      checked={isDefault}
                      disabled={isDraft}
                      onChange={() =>
                        onChange(
                          rows.map((row) =>
                            row.optionId === optionId ? { ...row, isDefault: row.id === id && !isDefault } : row,
                          ),
                        )
                      }
                      className="lg:justify-self-center max-lg:order-3 max-lg:w-full max-lg:gap-2.5"
                    >
                      <span className="text-14 text-ink lg:sr-only">За замовчуванням</span>
                    </Checkbox>
                    <IconButton
                      icon="trash"
                      tone="danger"
                      size="sm"
                      label={`${TEXT.remove}: ${name}`}
                      onClick={() => onChange(rows.filter((row) => row.id !== id))}
                      className={`max-lg:order-1 ${ROW_TRASH}`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="leading-[16px] text-ink-secondary max-lg:text-14 max-lg:leading-[17px]">Опцій ще немає.</p>
      )}
      <Button
        variant="secondary"
        icon="plus"
        disabled={Boolean(draft)}
        onClick={() => {
          setChosen(new Set());
          onChange([...rows, { id: String(Date.now()), priceChange: '', stock: '', isDefault: false }]);
        }}
        className="!h-[34px] w-fit !text-12.5 lg:-mt-1.5 max-lg:hidden"
      >
        Додати опцію
      </Button>
      <Button variant="secondary" icon="plus" onClick={() => setStep('option')} className="lg:hidden">
        Додати опцію
      </Button>
      <PickerSheet
        hasSearch
        isOpen={step === 'option'}
        onClose={() => closeStep('option')}
        title="Додати опцію"
        options={optionList}
        onSelect={(next) => {
          setPicked(next);
          setChosen(new Set());
          setStep('values');
        }}
        create={createOption}
      />
      <PickerSheet
        isOpen={step === 'values'}
        onClose={() => closeStep('values')}
        title={find(picked)?.name.uk ?? ''}
        options={valuesOf(picked)}
        chosen={chosen}
        onSelect={toggle}
        onDone={() => addChosen(picked)}
        create={createValue(picked)}
      />
    </Card>
  );
}
