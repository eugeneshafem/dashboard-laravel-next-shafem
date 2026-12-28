'use client';

import { useId, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { SETTINGS } from '@/config/settings';
import { cn } from '@/lib/cn';
import { BottomSheet } from './BottomSheet';
import { FIELD_BOX, FieldFrame } from './Field';
import { OptionDot, OptionList, PANEL, type Option } from './OptionList';
import { Popover } from './Popover';
import { SheetOptions } from './SheetList';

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
  /** Lower field inside a table row. */
  isSmall?: boolean;
  /** On a phone the values open in a bottom panel with this heading. */
  sheetTitle?: string;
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
  isSmall,
  sheetTitle,
  className,
}: SelectProps<Value>) {
  const id = useId();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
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
            onClick={(event) => {
              if (!sheetTitle || !window.matchMedia(`(max-width: ${SETTINGS.breakpointLg - 1}px)`).matches) return;
              event.preventDefault();
              setIsSheetOpen(true);
            }}
            className={cn(FIELD_BOX, 'text-left text-13 max-lg:text-15', isSmall && 'lg:!h-9')}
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
      {sheetTitle && (
        <BottomSheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)} title={sheetTitle}>
          <SheetOptions
            options={options}
            value={value}
            onSelect={(next) => {
              onChange(next);
              setIsSheetOpen(false);
            }}
          />
        </BottomSheet>
      )}
    </FieldFrame>
  );
}
