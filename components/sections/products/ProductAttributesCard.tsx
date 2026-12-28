'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DragHandle } from '@/components/ui/DragHandle';
import { IconButton } from '@/components/ui/IconButton';
import { PickerField, PickerSheet, type PickerOption } from '@/components/ui/Picker';
import { TEXT } from '@/config/texts';
import { useDragSort } from '@/hooks/useDragSort';
import { moveTo, patchItem } from '@/lib/list';
import type { Attribute } from '@/types/attributes';
import type { AttributeRow } from '@/types/product-form';
import { ROW_TRASH, sortUsedLast } from './rows';

type ProductAttributesCardProps = {
  rows: AttributeRow[];
  onChange: (rows: AttributeRow[]) => void;
  attributes: Attribute[];
  /** A new value typed right on the page. Returns its id. */
  onAddValue: (attributeId: string, name: string) => string;
  className?: string;
};

export function ProductAttributesCard({
  rows,
  onChange,
  attributes,
  onAddValue,
  className,
}: ProductAttributesCardProps) {
  const sort = useDragSort((id, overId) => onChange(moveTo(rows, id, overId)));
  /** Rows added now: their list of values has a search and a new value. */
  const [fresh, setFresh] = useState<string[]>([]);
  /** Steps of the bottom panel on a phone: the attribute, then its value. */
  const [step, setStep] = useState<'closed' | 'attribute' | 'value'>('closed');
  const [picked, setPicked] = useState<string>();

  // The first panel reports its closing when the second one is already open
  const closeStep = (closed: 'attribute' | 'value') => setStep((current) => (current === closed ? 'closed' : current));

  const find = (id?: string) => attributes.find((attribute) => attribute.id === id);
  const valuesOf = (id?: string): PickerOption[] =>
    find(id)?.values.map(({ id: value, name, color }) => ({ value, label: name.uk, dotColor: color })) ?? [];
  const used = new Set(rows.map(({ attributeId }) => attributeId));
  const attributeList = sortUsedLast(
    attributes.map(({ id, name }) => ({ value: id, label: name.uk, isUsed: used.has(id) })),
  );
  const createAttribute = { label: 'Створити характеристику', href: '/products/attributes/new' };

  function addRow(values: Partial<AttributeRow> = {}) {
    const id = String(Date.now());
    setFresh([...fresh, id]);
    onChange([...rows, { id, ...values }]);
  }

  const setValue = (id: string, valueId: string) => {
    onChange(patchItem(rows, id, { valueId }));
    setFresh(fresh.filter((item) => item !== id));
  };

  function finish(valueId: string) {
    addRow({ attributeId: picked, valueId });
    setStep('closed');
  }

  return (
    <Card isTight title="Характеристики" className={className}>
      {rows.length > 0 ? (
        <ul data-sort-list className="flex flex-col gap-2 max-lg:gap-3.5">
          {rows.map(({ id, attributeId, valueId }) => {
            const attribute = find(attributeId);
            const isFresh = fresh.includes(id);
            const values = valuesOf(attributeId);
            return (
              <li
                key={id}
                {...sort.rowProps(id)}
                className="grid grid-cols-[16px_minmax(120px,260px)_minmax(0,1fr)_32px] items-center gap-x-2.5 max-lg:grid-cols-[16px_minmax(0,1fr)_44px] max-lg:gap-y-1.5"
              >
                <DragHandle name={attribute?.name.uk ?? 'характеристика'} {...sort.handleProps(id)} />
                {attribute ? (
                  <span className="font-medium leading-[16px] max-lg:order-first max-lg:col-span-3 max-lg:text-ink-medium">
                    {attribute.name.uk}
                  </span>
                ) : (
                  <PickerField
                    hasSearch
                    label="Характеристика"
                    placeholder="Виберіть характеристику"
                    options={attributeList}
                    onSelect={(next) => onChange(patchItem(rows, id, { attributeId: next }))}
                    create={createAttribute}
                    menuClassName="w-[320px]"
                    className="max-lg:order-first max-lg:col-span-3"
                  />
                )}
                <PickerField
                  label={attribute?.name.uk ?? 'Значення'}
                  placeholder={attribute ? 'Виберіть значення' : 'Спочатку виберіть характеристику'}
                  disabled={!attribute}
                  options={values}
                  value={valueId}
                  hasSearch={isFresh || values.length > 6}
                  onSelect={(next) => setValue(id, next)}
                  create={
                    isFresh && attributeId
                      ? { label: 'Додати нове значення', onAdd: (name) => setValue(id, onAddValue(attributeId, name)) }
                      : undefined
                  }
                />
                <IconButton
                  icon="trash"
                  tone="danger"
                  size="sm"
                  label={`${TEXT.remove}: ${attribute?.name.uk ?? 'характеристика'}`}
                  onClick={() => onChange(rows.filter((row) => row.id !== id))}
                  className={ROW_TRASH}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="leading-[16px] text-ink-secondary max-lg:text-14 max-lg:leading-[17px]">
          Характеристик ще немає.
        </p>
      )}
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => addRow()}
        className="!h-[34px] w-fit !text-12.5 lg:-mt-1.5 max-lg:hidden"
      >
        Додати характеристику
      </Button>
      <Button variant="secondary" icon="plus" onClick={() => setStep('attribute')} className="lg:hidden">
        Додати характеристику
      </Button>
      <PickerSheet
        hasSearch
        isOpen={step === 'attribute'}
        onClose={() => closeStep('attribute')}
        title="Додати характеристику"
        options={attributeList}
        onSelect={(next) => {
          setPicked(next);
          setStep('value');
        }}
        create={createAttribute}
      />
      <PickerSheet
        hasSearch
        isOpen={step === 'value'}
        onClose={() => closeStep('value')}
        title={find(picked)?.name.uk ?? ''}
        options={valuesOf(picked)}
        onSelect={finish}
        create={{
          label: 'Додати нове значення',
          onAdd: (name) => picked && finish(onAddValue(picked, name)),
        }}
      />
    </Card>
  );
}
