'use client';

import { useId } from 'react';
import { cn } from '@/lib/cn';

type ToggleProps = {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  /** Visible caption. Without it pass ariaLabel. */
  label?: string;
  text?: string;
  ariaLabel?: string;
  disabled?: boolean;
};

export function Toggle({ isOn, onChange, label, text, ariaLabel, disabled }: ToggleProps) {
  const id = useId();
  const button = (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label ? undefined : ariaLabel}
      aria-labelledby={label ? id : undefined}
      disabled={disabled}
      onClick={() => onChange(!isOn)}
      className={cn(
        'toggle relative block h-5 w-9 shrink-0 rounded-10 p-0.5 before:absolute before:-inset-2.5 disabled:opacity-50',
        isOn ? 'bg-accent' : 'bg-line-check',
      )}
    >
      <span
        className={cn('block size-4 rounded-full bg-white transition-transform duration-200', isOn && 'translate-x-4')}
      />
    </button>
  );
  if (!label) return button;

  return (
    <div className="toggle-row flex items-center gap-3">
      {button}
      <div className="flex flex-col gap-0.5">
        <span id={id} className="text-13 font-semibold leading-[16px]">
          {label}
        </span>
        {text && <span className="text-12 leading-[15px] text-ink-secondary">{text}</span>}
      </div>
    </div>
  );
}
