'use client';

import { useState } from 'react';
import { HEAD_ROW, HIDDEN_LABEL, ROW_CARD, WideCard } from '@/components/sections/settings/WideCard';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { PageHead } from '@/components/ui/PageHead';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import {
  CURRENCIES,
  checkCurrencies,
  cleanCurrencies,
  cleanRate,
  currencyLabel,
  currencyOptions,
  newCurrency,
  parseRate,
  setDefaultCurrency,
} from '@/lib/currencies';
import { patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import type { CurrencyRow } from '@/types/currency';

const GRID = 'lg:grid lg:grid-cols-[minmax(0,320px)_minmax(0,320px)_160px_38px] lg:gap-3';

/** «Валюта»: currencies of the shop, their rates and the default one. */
export function CurrencyEditor({ initialRows }: { initialRows: CurrencyRow[] }) {
  const showToast = useToast();
  const [currencies, setCurrencies] = useState(initialRows);
  // The errors appear on saving; a new row is not checked until the next one
  const [checked, setChecked] = useState<string[]>([]);
  const errors = checkCurrencies(currencies.filter(({ id }) => checked.includes(id)));

  /** STUB: nothing is stored yet. BACKEND: save the rows; the top bar takes the new rate of the dollar. */
  function save() {
    const next = cleanCurrencies(currencies);
    const isValid = Object.keys(checkCurrencies(next)).length === 0;
    setCurrencies(next);
    setChecked(isValid ? [] : next.map(({ id }) => id));
    if (isValid) showToast('Валюти збережено');
    else showToast('Перевірте поля з помилками', { tone: 'error' });
  }
  const saveButton = <Button onClick={save}>{TEXT.save}</Button>;

  const base = currencies.find(({ isDefault }) => isDefault)?.code;
  const rateLabel = ['Курс', CURRENCIES.find(({ code }) => code === base)?.sign].filter(Boolean).join(', ');
  const free = CURRENCIES.map(({ code }) => code).filter((code) => currencies.every((row) => row.code !== code));

  return (
    <>
      <PageHead isTight crumbs={pageCrumbs('/products/currency')} title="Валюта" actions={saveButton} />
      <WideCard title="Валюти магазину">
        <div aria-hidden="true" className={cn(GRID, HEAD_ROW)}>
          <span>Валюта</span>
          <span>{rateLabel}</span>
          <span>За замовчуванням</span>
        </div>
        <ul className="flex flex-col gap-3 max-lg:gap-3.5">
          {currencies.map((row) => {
            const { id, code, rate, isDefault } = row;
            const title = code ? currencyLabel(code) : 'нова валюта';
            const patch = (values: Partial<CurrencyRow>) => setCurrencies(patchItem(currencies, id, values));
            return (
              <li
                key={id}
                className={cn(
                  'currency max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:justify-between max-lg:gap-3 max-lg:p-3.5',
                  GRID,
                  ROW_CARD,
                )}
              >
                <Select
                  label="Валюта"
                  placeholder="Виберіть валюту"
                  sheetTitle="Валюта"
                  // Every currency is added once
                  options={currencyOptions(code ? [code, ...free] : free)}
                  value={code}
                  error={errors[`${id}:code`]}
                  // The other rates are counted from the default currency
                  disabled={isDefault}
                  onChange={(next) => patch({ code: next })}
                  className={cn(HIDDEN_LABEL, 'max-lg:basis-full')}
                />
                <TextField
                  label={rateLabel}
                  placeholder="Наприклад, 41,5"
                  inputMode="decimal"
                  value={rate}
                  error={errors[`${id}:rate`]}
                  disabled={isDefault}
                  onChange={(event) => patch({ rate: cleanRate(event.target.value) })}
                  className={cn(HIDDEN_LABEL, 'max-lg:basis-full')}
                />
                <Checkbox
                  aria-label={`За замовчуванням: ${title}`}
                  checked={isDefault}
                  disabled={!isDefault && (!code || !parseRate(rate))}
                  // One currency is always the default: a press on it changes nothing
                  onChange={() => !isDefault && setCurrencies(setDefaultCurrency(currencies, id))}
                  className="h-10 justify-self-start"
                >
                  <span className="text-14 text-ink lg:hidden">За замовчуванням</span>
                </Checkbox>
                {/* CLIENT: no trash at the default currency, it cannot be deleted */}
                {!isDefault && (
                  <IconButton
                    icon="trash"
                    tone="danger"
                    label={`Видалити валюту: ${title}`}
                    onClick={() => setCurrencies(currencies.filter((other) => other !== row))}
                    className="lg:my-px"
                  />
                )}
              </li>
            );
          })}
        </ul>
        {currencies.length < CURRENCIES.length && (
          <Button
            variant="secondary"
            icon="plus"
            onClick={() => setCurrencies([...currencies, newCurrency()])}
            className="self-start max-lg:self-stretch"
          >
            Додати валюту
          </Button>
        )}
      </WideCard>
      <BottomBar>
        <div className="flex grow [&>*]:flex-1">{saveButton}</div>
      </BottomBar>
    </>
  );
}
