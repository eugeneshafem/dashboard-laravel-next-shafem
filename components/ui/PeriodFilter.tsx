'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { addDays, formatDate, formatRange, today } from '@/lib/dates';
import { cn } from '@/lib/cn';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Calendar, type DateRange } from './Calendar';
import { FilterButton } from './Filters';
import { OptionList, PANEL, type Option } from './OptionList';
import { Popover } from './Popover';

export type PeriodPreset = '' | 'today' | '7' | '30';
export type Period = { preset: PeriodPreset } | Required<DateRange>;

const PRESETS: Option<PeriodPreset>[] = [
  { value: '', label: 'Увесь період' },
  { value: 'today', label: 'Сьогодні' },
  { value: '7', label: 'Останні 7 днів' },
  { value: '30', label: 'Останні 30 днів' },
];

export function periodLabel(period: Period): string {
  if ('from' in period) return formatRange(period.from, period.to);
  return PRESETS.find((option) => option.value === period.preset)?.label ?? PRESETS[0].label;
}

/** First and last day of the period; undefined means the whole period. */
export function periodRange(period: Period): Required<DateRange> | undefined {
  if ('from' in period) return period;
  if (!period.preset) return undefined;
  const to = today();
  return { from: period.preset === 'today' ? to : addDays(to, 1 - Number(period.preset)), to };
}

type PeriodPanelProps = {
  value: Period;
  onChange: (value: Period) => void;
  /** Days after today can be chosen: scheduled articles. */
  hasFuture?: boolean;
};

/** Ready periods, own dates and the calendar. Used in the filter and in the mobile panel. */
export function PeriodPanel({ value, onChange, hasFuture }: PeriodPanelProps) {
  const [range, setRange] = useState<DateRange>('from' in value ? value : {});
  const [hasCalendar, setHasCalendar] = useState('from' in value);

  return (
    <div className="period-panel flex items-start gap-2 max-lg:flex-col max-lg:items-stretch">
      <div className={cn(PANEL, 'w-[300px] max-lg:w-full')}>
        <OptionList
          hasCheck
          options={PRESETS}
          value={'preset' in value ? value.preset : undefined}
          onSelect={(preset) => onChange({ preset })}
        />
        <div className="mx-2.5 mb-[5px] h-px bg-line" />
        <div className="flex flex-col gap-2.5 px-3.5 pb-3.5 pt-1.5">
          <p className="text-13 font-semibold">Свій період</p>
          <div className="flex gap-2">
            {(['from', 'to'] as const).map((edge) => (
              <button
                key={edge}
                type="button"
                aria-expanded={hasCalendar}
                onClick={() => setHasCalendar(true)}
                className="flex min-w-0 flex-1 flex-col gap-[5px] text-left"
              >
                <span className="text-11.5 font-medium leading-[16px] text-ink-secondary">
                  {edge === 'from' ? 'Від' : 'До'}
                </span>
                <span
                  data-open={hasCalendar}
                  className="field flex h-[38px] w-full items-center pl-[13px] pr-[11px] text-13 max-lg:h-11"
                >
                  <span className="grow">{formatDate(range[edge] ?? '')}</span>
                  <Icon name="calendar" className="text-ink-secondary" />
                </span>
              </button>
            ))}
          </div>
          <Button
            disabled={!range.from}
            onClick={() => range.from && onChange({ from: range.from, to: range.to ?? range.from })}
          >
            {TEXT.apply}
          </Button>
        </div>
      </div>
      {hasCalendar && (
        <div className={cn(PANEL, 'max-lg:self-center')}>
          <Calendar value={range} onChange={setRange} max={hasFuture ? undefined : today()} />
        </div>
      )}
    </div>
  );
}

/** «Реєстрація: увесь період», «Реєстрація: 08.12 – 24.12.2026» */
export const titledPeriod = (title: string, period: Period) => {
  const label = periodLabel(period);
  return `${title}: ${label[0].toLowerCase()}${label.slice(1)}`;
};

export function PeriodFilter({ value, onChange, title, hasFuture }: PeriodPanelProps & { title?: string }) {
  const label = title ? titledPeriod(title, value) : periodLabel(value);
  return (
    <Popover kind="dialog" label="Період" trigger={(props) => <FilterButton trigger={props}>{label}</FilterButton>}>
      {(close) => (
        <PeriodPanel
          key={JSON.stringify(value)}
          value={value}
          hasFuture={hasFuture}
          onChange={(next) => {
            onChange(next);
            close();
          }}
        />
      )}
    </Popover>
  );
}

const QUICK: Option<PeriodPreset>[] = [
  { value: 'today', label: 'Сьогодні' },
  { value: '7', label: '7 днів' },
  { value: '30', label: '30 днів' },
];

type PeriodSheetProps = PeriodPanelProps & { isOpen: boolean; onClose: () => void };

/** The same choice on a phone: the panel from the bottom. */
export function PeriodSheet({ isOpen, onClose, value, onChange, hasFuture }: PeriodSheetProps) {
  const [draft, setDraft] = useState<Period>(value);
  const [applied, setApplied] = useState(value);
  if (JSON.stringify(applied) !== JSON.stringify(value)) {
    setApplied(value);
    setDraft(value);
  }
  const range: DateRange = 'from' in draft ? draft : (periodRange(draft) ?? {});
  const [start, setStart] = useState<string>();
  const shown: DateRange = start ? { from: start } : range;

  function finish(next: Period) {
    setStart(undefined);
    setDraft(next);
    onChange(next);
    onClose();
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Період"
      actions={
        <>
          <Button variant="secondary" onClick={() => finish({ preset: '' })}>
            {TEXT.reset}
          </Button>
          <Button onClick={() => finish(start ? { from: start, to: start } : draft)}>{TEXT.apply}</Button>
        </>
      }
    >
      <div className="flex gap-2">
        {QUICK.map((option) => {
          const isCurrent = !start && 'preset' in draft && draft.preset === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isCurrent}
              onClick={() => {
                setStart(undefined);
                setDraft({ preset: option.value });
              }}
              className={cn(
                'h-11 flex-1 rounded-8 border text-14 font-medium',
                isCurrent ? 'border-accent bg-accent-light text-accent-text' : 'border-line-field bg-white',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2.5">
        {(['from', 'to'] as const).map((edge) => (
          <div key={edge} className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="text-13 font-medium leading-[16px] text-ink-medium">{edge === 'from' ? 'Від' : 'До'}</span>
            <span className="field flex h-11 items-center px-[13px] text-15">
              <span className="grow">{formatDate(shown[edge] ?? '')}</span>
              <Icon name="calendar" className="text-ink-secondary" />
            </span>
          </div>
        ))}
      </div>
      <Calendar
        key={isOpen ? 'open' : 'closed'}
        size="lg"
        value={shown}
        max={hasFuture ? undefined : today()}
        className="pt-5"
        onChange={({ from, to }) => {
          if (from && to) {
            setStart(undefined);
            setDraft({ from, to });
          } else setStart(from);
        }}
      />
    </BottomSheet>
  );
}
