'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { Button } from './Button';
import { OptionList, PANEL, type Option } from './OptionList';
import { Popover, type TriggerProps } from './Popover';
import { SearchBox } from './SearchBox';

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
};

/** Search above a table. Reports the value after a short pause in typing, an empty field at once.
 * CLIENT: wider on a desktop than in the design (270–300 px). */
export function SearchField({ value, onChange, placeholder, className }: SearchFieldProps) {
  const [text, setText] = useState(value);
  const [applied, setApplied] = useState(value);
  const timer = useRef<number>(undefined);

  // The value changed outside: «Скинути все» or the browser back button.
  if (value !== applied) {
    setApplied(value);
    if (value !== text.trim()) setText(value);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function handleChange(next: string) {
    setText(next);
    window.clearTimeout(timer.current);
    if (!next) return onChange('');
    timer.current = window.setTimeout(() => onChange(next.trim()), SETTINGS.searchDelay);
  }

  return (
    <SearchBox
      value={text}
      onChange={handleChange}
      placeholder={placeholder}
      className={cn(
        'search-field !h-[38px] lg:w-[300px] midlg:w-[340px] xl:w-[380px] xxl:w-[420px] max-lg:!h-11',
        className,
      )}
    />
  );
}

type FilterButtonProps = {
  trigger: TriggerProps;
  children: string;
  /** Shows a cross instead of the arrow. */
  onClear?: () => void;
};

export function FilterButton({ trigger, children, onClear }: FilterButtonProps) {
  return (
    <span className="filter-button relative inline-flex shrink-0">
      <button
        {...trigger}
        type="button"
        className="fill flex h-[38px] items-center gap-3 whitespace-nowrap rounded-8 border border-line-field bg-white pl-[13px] pr-3 text-13 font-medium [--fill:theme(colors.surface.hover)] aria-expanded:border-accent aria-expanded:ring-1 aria-expanded:ring-inset aria-expanded:ring-accent"
      >
        {children}
        {onClear ? <span className="size-[13px]" /> : <Icon name="chevronDown" className="text-ink-secondary" />}
      </button>
      {onClear && (
        <button
          type="button"
          aria-label={`${TEXT.reset}: ${children}`}
          onClick={onClear}
          className="absolute inset-y-0 right-0 z-1 flex w-9 items-center justify-center rounded-8 -outline-offset-2"
        >
          <Icon name="close" size={13} stroke={1.5} />
        </button>
      )}
    </span>
  );
}

const ALL = 'усі';
const shortAll = (label: string) => (label.startsWith(`${ALL} `) ? ALL : label);

type FilterSelectProps<Value extends string> = {
  /** «Оплата» → the button shows «Оплата: усі». */
  title: string;
  /** The first option means «no filter» and has an empty value. */
  options: readonly Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

export function FilterSelect<Value extends string>({ title, options, value, onChange }: FilterSelectProps<Value>) {
  const current = options.find((option) => option.value === value) ?? options[0];
  // «Усі теги» in the list, «Тег: усі» on the button
  const caption = current === options[0] ? shortAll(current.label.toLowerCase()) : current.label;
  return (
    <Popover label={title} trigger={(props) => <FilterButton trigger={props}>{`${title}: ${caption}`}</FilterButton>}>
      {(close) => (
        <div className={cn(PANEL, 'min-w-[220px]')}>
          <OptionList
            hasCheck
            options={options}
            value={value}
            onSelect={(next) => {
              onChange(next);
              close();
            }}
          />
        </div>
      )}
    </Popover>
  );
}

export type Chip = { key: string; label: string; onRemove: () => void };

/** Chosen filters with a cross and «Скинути все». */
export function FilterChips({ chips, onReset }: { chips: Chip[]; onReset: () => void }) {
  if (!chips.length) return null;
  return (
    <div className="filter-chips flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          aria-label={`${TEXT.reset}: ${chip.label}`}
          onClick={chip.onRemove}
          className="fill flex h-8 items-center gap-2 rounded-8 bg-accent-light px-3 text-13 font-medium text-accent-text [--fill:theme(colors.status.sent)] max-lg:h-9"
        >
          {chip.label}
          <Icon name="close" size={12} stroke={1.5} />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="fill flex h-8 items-center rounded-8 border border-line-field bg-white px-3 text-13 font-medium [--fill:theme(colors.surface.hover)] max-lg:h-9"
      >
        {TEXT.resetAll}
      </button>
    </div>
  );
}

type SelectionActionsProps = {
  onRemove?: () => void;
  onClear: () => void;
  /** Only the icon on the red button. */
  isCompact?: boolean;
  /** «Видалити (2)»: for the tables without «Масові дії». */
  count?: number;
};

/** Red «Видалити» and the cross that appear next to «Масові дії» while rows are selected. */
export function SelectionActions({ onRemove, onClear, isCompact, count }: SelectionActionsProps) {
  return (
    <>
      {onRemove && isCompact && (
        <button
          type="button"
          aria-label={TEXT.remove}
          onClick={onRemove}
          className="flex size-11 shrink-0 items-center justify-center rounded-8 bg-danger text-white"
        >
          <Icon name="trash" />
        </button>
      )}
      {onRemove && !isCompact && (
        <Button variant="danger" icon="trash" onClick={onRemove}>
          {count ? `${TEXT.remove} (${count})` : TEXT.remove}
        </Button>
      )}
      <button
        type="button"
        aria-label={TEXT.clearSelection}
        title={TEXT.clearSelection}
        onClick={onClear}
        className="fill flex size-[38px] shrink-0 items-center justify-center rounded-8 border border-line-field bg-white [--fill:theme(colors.surface.hover)] max-lg:size-11"
      >
        <Icon name="close" className="max-lg:size-[18px]" />
      </button>
    </>
  );
}
