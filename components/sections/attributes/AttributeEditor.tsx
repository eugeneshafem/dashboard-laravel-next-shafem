'use client';

import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { useRecordForm } from '@/hooks/useRecordForm';
import { translatedLanguages } from '@/lib/productForm';
import type { Attribute } from '@/types/attributes';
import { ATTRIBUTE_TYPES, hasValues } from './attributeTypes';
import { ValuesCard } from './ValuesCard';

const PLACES: { value: Attribute['places'][number]; label: string }[] = [
  { value: 'product', label: 'На сторінці товару' },
  { value: 'card', label: 'У картці в каталозі' },
  { value: 'filters', label: 'У фільтрах каталогу' },
];

type AttributeEditorProps = {
  /** Empty for a new attribute. */
  id?: string;
  initialForm: Attribute;
  isCopy?: boolean;
};

export function AttributeEditor({ id, initialForm, isCopy }: AttributeEditorProps) {
  const state = useRecordForm(initialForm);
  const { form, change, language } = state;
  const isList = hasValues(form.type);
  const valueNames = isList ? form.values.map(({ name }) => name) : [];

  return (
    <RecordPage
      list="/products/attributes"
      id={id}
      isCopy={isCopy}
      words={{
        create: 'Нова характеристика',
        saved: 'Характеристику збережено',
        removed: 'Характеристику видалено',
        remove: 'Видалити характеристику',
        copied: 'Характеристику скопійовано',
        whose: 'характеристики',
      }}
      state={state}
      translated={translatedLanguages(form.name, ...valueNames)}
      onSave={() =>
        state.save('Вкажіть назву характеристики', (next) => ({
          ...next,
          values: next.values.filter(({ name }) => name.uk.trim()),
        }))
      }
    >
      <div className="attribute-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <Card isTight title="Основні дані" className="order-2 xl:order-none">
            <div className="grid gap-3.5 lg:grid-cols-2">
              <TextField
                label="Назва"
                placeholder="Наприклад, Товщина скла"
                value={form.name[language] ?? ''}
                error={language === 'uk' ? state.nameError : undefined}
                onChange={(event) => change({ name: { ...form.name, [language]: event.target.value } })}
              />
              <Select
                label="Тип"
                sheetTitle="Тип характеристики"
                options={ATTRIBUTE_TYPES}
                value={form.type}
                onChange={(type) => change({ type })}
              />
            </div>
          </Card>
          {isList && (
            <ValuesCard
              values={form.values}
              onChange={(values) => change({ values })}
              language={language}
              className="order-3 xl:order-none"
            />
          )}
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          <StatusCard
            isActive={form.isActive}
            onActive={(isActive) => change({ isActive })}
            className="order-1 xl:order-none"
          />
          <Card isTight title="Де показувати" className="order-4 xl:order-none">
            {PLACES.map(({ value, label }) => (
              <Checkbox
                key={value}
                checked={form.places.includes(value)}
                onChange={() =>
                  change({
                    places: form.places.includes(value)
                      ? form.places.filter((item) => item !== value)
                      : [...form.places, value],
                  })
                }
                className="gap-2.5"
              >
                <span className="text-13 leading-[16px] text-ink max-lg:text-14 max-lg:leading-[20px]">{label}</span>
              </Checkbox>
            ))}
          </Card>
        </div>
      </div>
    </RecordPage>
  );
}
