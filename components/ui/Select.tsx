'use client';

import { useId } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';
import { FIELD_BOX, FieldFrame } from './Field';
import { OptionDot, OptionList, PANEL, type Option } from './OptionList';
import { Popover } from './Popover';

type SelectProps<Value extends string> = {
  label?: string;
  /** Name for screen readers when there is no visible label. */
  ariaLabel?: string;
  options: readonly Option<Value>[];
  value?: Value;
  onChange: (value: Value) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
};

/** Form field with a drop-down list. */
export function Select<Value extends string>({
  label,
  ariaLabel,
  options,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  className,
}: SelectProps<Value>) {
  const id = useId();
  const current = options.find((option) => option.value === value);
  return (
    <FieldFrame label={label} htmlFor={id} error={error} errorId={`${id}-error`} className={className}>
      <Popover
        label={label ?? ariaLabel}
        matchWidth
        trigger={(props, isOpen) => (
          <button
            {...props}
            id={id}
            type="button"
            disabled={disabled}
            aria-label={ariaLabel && `${ariaLabel}: ${current?.label ?? placeholder ?? ''}`}
            aria-describedby={error ? `${id}-error` : undefined}
            data-open={isOpen}
            data-invalid={Boolean(error)}
            data-disabled={disabled}
            className={cn(FIELD_BOX, 'text-left text-13 max-lg:text-15')}
          >
            {current && <OptionDot option={current} className="size-2 max-lg:size-2.5" />}
            <span className={cn('min-w-0 grow truncate', !current && 'text-ink-secondary')}>
              {current?.label ?? placeholder}
            </span>
            <Icon name="chevronDown" stroke={1.5} className="text-ink-secondary" />
          </button>
        )}
      >
        {(close) => (
          <div className={PANEL}>
            <OptionList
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
    </FieldFrame>
  );
}
