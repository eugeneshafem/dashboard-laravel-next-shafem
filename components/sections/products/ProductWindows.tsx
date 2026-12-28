'use client';

import { useState, type ReactNode } from 'react';
import { CategoryPicker } from '@/components/sections/categories/CategoryPicker';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { DateField } from '@/components/ui/DateField';
import { TextField } from '@/components/ui/Field';
import { RadioList } from '@/components/ui/RadioList';
import { TEXT } from '@/config/texts';
import { PRICE_GROUPS, PRODUCT_WORDS } from '@/lib/catalogOptions';
import { addDays, addMonths, today, type IsoDate } from '@/lib/dates';
import { plural } from '@/lib/format';
import type { Category, PriceGroup } from '@/types/catalog';

type WindowProps = { isOpen: boolean; onClose: () => void; count: number };

type FormWindowProps = WindowProps & {
  title: string;
  /** Text after «Вибрано 3 товари.» */
  note?: string;
  saveLabel?: string;
  onSave: () => void;
  isDisabled?: boolean;
  className?: string;
  children: ReactNode;
};

/** Frame of the windows for the selected products. */
function FormWindow({
  isOpen,
  onClose,
  count,
  title,
  note,
  saveLabel,
  onSave,
  isDisabled,
  className,
  children,
}: FormWindowProps) {
  return (
    <BottomSheet
      isForm
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      className={className}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            {TEXT.cancel}
          </Button>
          <Button onClick={onSave} disabled={isDisabled}>
            {saveLabel ?? TEXT.save}
          </Button>
        </>
      }
    >
      <p className="text-13 leading-[16px] text-ink-medium max-lg:text-14 max-lg:leading-[17px] max-lg:text-ink-secondary">
        {`Вибрано ${plural(count, PRODUCT_WORDS)}.${note ? ` ${note}` : ''}`}
      </p>
      {children}
    </BottomSheet>
  );
}

const STOCK_ACTIONS = [
  { value: 'set', label: 'Встановити залишок' },
  { value: 'add', label: 'Додати до залишку' },
  { value: 'subtract', label: 'Зменшити залишок' },
] as const;
type StockAction = (typeof STOCK_ACTIONS)[number]['value'];

const nextStock = (action: StockAction, stock: number, amount: number) =>
  action === 'set' ? amount : Math.max(0, stock + (action === 'add' ? amount : -amount));

export function QuantityWindow({
  onSave,
  ...window
}: WindowProps & { onSave: (next: (stock: number) => number) => void }) {
  const [action, setAction] = useState<StockAction>('set');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string>();

  function save() {
    if (!amount) return setError('Вкажіть кількість');
    onSave((stock) => nextStock(action, stock, Number(amount)));
    setAmount('');
  }

  return (
    <FormWindow {...window} title="Змінити кількість" onSave={save}>
      <RadioList label="Що зробити із залишком" options={STOCK_ACTIONS} value={action} onChange={setAction} />
      <TextField
        label="Кількість"
        inputMode="numeric"
        unit="шт."
        value={amount}
        error={error}
        onChange={(event) => {
          setAmount(event.target.value.replace(/\D/g, '').slice(0, 6));
          setError(undefined);
        }}
      />
    </FormWindow>
  );
}

type CategoryWindowProps = WindowProps & {
  mode: 'add' | 'remove';
  categories: Category[];
  onSave: (ids: string[]) => void;
};

export function CategoryWindow({ mode, categories, onSave, ...window }: CategoryWindowProps) {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const isAdding = mode === 'add';

  function toggle(id: string) {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  }

  return (
    <FormWindow
      {...window}
      title={isAdding ? 'Додати категорію' : 'Прибрати категорію'}
      note={isAdding ? 'Поточні категорії залишаться.' : undefined}
      saveLabel={isAdding ? 'Додати' : 'Прибрати'}
      onSave={() => onSave([...chosen])}
      isDisabled={!chosen.size}
    >
      <CategoryPicker look="form" categories={categories} chosen={chosen} onToggle={toggle} />
    </FormWindow>
  );
}

export type SaleValues = { groups: PriceGroup[]; percent: number; from?: IsoDate; to?: IsoDate };

export function SaleWindow({ onSave, ...window }: WindowProps & { onSave: (values: SaleValues) => void }) {
  const [groups, setGroups] = useState<PriceGroup[]>(['retail']);
  const [percent, setPercent] = useState('');
  const [from, setFrom] = useState<IsoDate | undefined>(today);
  // Till the end of the month
  const [to, setTo] = useState<IsoDate | undefined>(() => addDays(addMonths(today(), 1), -1));
  const [isTried, setIsTried] = useState(false);
  const size = Number(percent);
  const errors = {
    groups: !groups.length && 'Виберіть, для кого акція',
    percent: !(size > 0 && size < 100) && 'Вкажіть знижку від 1 до 99',
    to: Boolean(from && to && to < from) && 'Кінець раніше за початок',
  };
  const errorOf = (key: keyof typeof errors) => (isTried && errors[key]) || undefined;

  function save() {
    setIsTried(true);
    if (!Object.values(errors).some(Boolean)) onSave({ groups, percent: size, from, to });
  }

  const dates = [
    { label: 'Початок', value: from, set: setFrom, error: undefined },
    { label: 'Кінець', value: to, set: setTo, error: errorOf('to') },
  ];

  return (
    <FormWindow {...window} title="Призначити акцію" saveLabel="Призначити" onSave={save} className="lg:!w-[500px]">
      <fieldset className="flex flex-col gap-2.5 max-lg:gap-2">
        <legend className="mb-2.5 text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">Для кого</legend>
        <div className="flex gap-6">
          {PRICE_GROUPS.map(({ key, title }) => (
            <Checkbox
              key={key}
              checked={groups.includes(key)}
              onChange={() =>
                setGroups(groups.includes(key) ? groups.filter((item) => item !== key) : [...groups, key])
              }
              className="gap-2.5"
            >
              <span className="text-13 text-ink max-lg:text-14">{title}</span>
            </Checkbox>
          ))}
        </div>
        {errorOf('groups') && (
          <p role="alert" className="text-12 font-medium text-danger">
            {errorOf('groups')}
          </p>
        )}
      </fieldset>
      <TextField
        label="Знижка"
        inputMode="numeric"
        unit="%"
        value={percent}
        error={errorOf('percent')}
        onChange={(event) => setPercent(event.target.value.replace(/\D/g, '').slice(0, 2))}
      />
      <div className="grid grid-cols-2 gap-3.5 max-lg:gap-3">
        {dates.map(({ label, value, set, error }) => (
          <DateField
            key={label}
            label={label}
            value={value}
            error={error}
            onChange={set}
            hint={
              <Checkbox checked={!value} onChange={() => set(value ? undefined : today())} className="max-lg:gap-[7px]">
                <span className="max-lg:text-12.5 max-lg:text-ink">Не встановлювати</span>
              </Checkbox>
            }
          />
        ))}
      </div>
      <p className="text-12 leading-[16px] text-ink-secondary max-lg:text-13">
        Акція ввімкнеться і вимкнеться автоматично за датами.
      </p>
    </FormWindow>
  );
}
