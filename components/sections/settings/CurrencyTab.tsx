import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/cn';
import { CURRENCIES, cleanRate, currencyLabel, currencyOptions, parseRate, setDefaultCurrency } from '@/lib/currencies';
import { patchItem } from '@/lib/list';
import { newCurrency } from '@/lib/settingsForm';
import type { CurrencyRow } from '@/types/settings';
import type { SettingsTabProps } from './SettingsEditor';
import { HEAD_ROW, HIDDEN_LABEL, ROW_CARD, WideCard } from './WideCard';

const GRID = 'lg:grid lg:grid-cols-[minmax(0,320px)_minmax(0,320px)_160px_38px] lg:gap-3';

/** «Валюта»: currencies of the shop, their rates and the default one. */
export function CurrencyTab({ form, change, errors }: SettingsTabProps) {
  const { currencies } = form;
  const setCurrencies = (next: CurrencyRow[]) => change({ currencies: next });
  const base = currencies.find(({ isDefault }) => isDefault)?.code;
  const rateLabel = ['Курс', CURRENCIES.find(({ code }) => code === base)?.sign].filter(Boolean).join(', ');
  const free = CURRENCIES.map(({ code }) => code).filter((code) => currencies.every((row) => row.code !== code));

  return (
    <WideCard title="Валюта">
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
                error={errors[`currency:${id}:code`]}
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
                error={errors[`currency:${id}:rate`]}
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
              <IconButton
                icon="trash"
                tone="danger"
                label={`Видалити валюту: ${title}`}
                disabled={isDefault}
                onClick={() => setCurrencies(currencies.filter((other) => other !== row))}
                className="lg:my-px"
              />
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
  );
}
