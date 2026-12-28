'use client';

import { useId } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { Option } from './OptionList';

type RadioListProps<Value extends string> = {
  /** Name of the group for screen readers. */
  label: string;
  options: readonly Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

/** One of several values: circles on a computer, rows with a tick on a phone. */
export function RadioList<Value extends string>({ label, options, value, onChange }: RadioListProps<Value>) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="radio-list flex flex-col gap-3 max-lg:gap-0">
      {options.map((option) => (
        <label
          key={option.value}
          className="flex items-center gap-2.5 text-13 leading-[16px] max-lg:h-12 max-lg:border-b max-lg:border-line max-lg:text-15 max-lg:font-medium max-lg:last:border-b-0 max-lg:has-[:checked]:font-semibold"
        >
          <span className="relative flex shrink-0 max-lg:order-2">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer size-4 appearance-none rounded-full border border-line-check bg-white checked:border-accent focus-visible:rounded-full max-lg:size-[18px] max-lg:border-transparent max-lg:bg-transparent max-lg:checked:border-transparent"
            />
            <span className="pointer-events-none absolute inset-0 m-auto size-2 rounded-full bg-accent opacity-0 peer-checked:opacity-100 max-lg:hidden" />
            <Icon
              name="check"
              size={18}
              className="pointer-events-none absolute inset-0 text-accent opacity-0 peer-checked:opacity-100 lg:hidden"
            />
          </span>
          <span className="grow">{option.label}</span>
        </label>
      ))}
    </div>
  );
}
