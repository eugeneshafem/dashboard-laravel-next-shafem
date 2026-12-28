'use client';

import { useState } from 'react';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { useRecordForm } from '@/hooks/useRecordForm';
import { normalizeHex } from '@/lib/color';
import { translatedLanguages } from '@/lib/productForm';
import type { ProductOption } from '@/types/attributes';
import { OptionValuesCard } from './OptionValuesCard';
import { OPTION_VIEWS } from './optionViews';

type OptionEditorProps = {
  /** Empty for a new option. */
  id?: string;
  initialForm: ProductOption;
  isCopy?: boolean;
};

export function OptionEditor({ id, initialForm, isCopy }: OptionEditorProps) {
  const state = useRecordForm(initialForm);
  const { form, change, language } = state;
  const [hasErrors, setHasErrors] = useState(false);
  const isColors = form.view === 'colors';

  function save() {
    const values = form.values.filter(({ name }) => name.uk.trim());
    const isWrong = isColors && values.some(({ color }) => !normalizeHex(color ?? ''));
    setHasErrors(isWrong);
    if (isWrong) return false;
    return state.save('Вкажіть назву опції', (next) => ({
      ...next,
      values: values.map((value) => ({ ...value, color: normalizeHex(value.color ?? '') })),
    }));
  }

  return (
    <RecordPage
      list="/products/options"
      id={id}
      isCopy={isCopy}
      words={{
        create: 'Нова опція',
        saved: 'Опцію збережено',
        removed: 'Опцію видалено',
        remove: 'Видалити опцію',
        copied: 'Опцію скопійовано',
        whose: 'опції',
      }}
      state={state}
      translated={translatedLanguages(form.name, ...form.values.map(({ name }) => name))}
      onSave={save}
    >
      <div className="option-page flex flex-col gap-3.5 lg:gap-5">
        <div className="contents gap-5 xl:flex">
          <Card isTight title="Основні дані" className="order-2 min-w-0 xl:grow">
            <div className="grid gap-3.5 lg:grid-cols-2">
              <TextField
                label="Назва"
                placeholder="Наприклад, Колір профілю"
                value={form.name[language] ?? ''}
                error={language === 'uk' ? state.nameError : undefined}
                onChange={(event) => change({ name: { ...form.name, [language]: event.target.value } })}
              />
              <Select
                label="Вигляд на сайті"
                sheetTitle="Вигляд на сайті"
                options={OPTION_VIEWS}
                value={form.view}
                onChange={(view) => change({ view })}
              />
            </div>
          </Card>
          <StatusCard
            isActive={form.isActive}
            onActive={(isActive) => change({ isActive })}
            className="order-1 shrink-0 xl:order-3 xl:w-[320px] xxl:w-[400px]"
          />
        </div>
        <OptionValuesCard
          values={form.values}
          onChange={(values) => change({ values })}
          defaultValue={form.defaultValue}
          onDefault={(defaultValue) => change({ defaultValue })}
          language={language}
          hasColors={isColors}
          hasErrors={hasErrors}
          className="order-3"
        />
      </div>
    </RecordPage>
  );
}
