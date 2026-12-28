'use client';

import { Icon } from '@/components/icons/Icon';

type StepperProps = { value: number; onChange: (value: number) => void; min?: number; label: string };

const BUTTON =
  'flex h-full w-[34px] items-center justify-center rounded-8 text-ink-medium transition-colors hover:text-ink disabled:opacity-40 -outline-offset-2 max-lg:w-10';

/** − 1 + */
export function Stepper({ value, onChange, min = 1, label }: StepperProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="stepper inline-flex h-9 shrink-0 items-center rounded-8 border border-line-field bg-white max-lg:h-11"
    >
      <button
        type="button"
        aria-label="Менше"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={BUTTON}
      >
        <Icon name="minus" className="max-lg:size-4" />
      </button>
      <output className="flex h-full min-w-[34px] items-center justify-center border-x border-line-field px-1 text-13 font-semibold max-lg:min-w-0 max-lg:border-0 max-lg:px-0 max-lg:text-14">
        {value}
      </output>
      <button type="button" aria-label="Більше" onClick={() => onChange(value + 1)} className={BUTTON}>
        <Icon name="plus" size={13} stroke={1.083} className="max-lg:size-4" />
      </button>
    </div>
  );
}
