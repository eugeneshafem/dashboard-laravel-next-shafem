'use client';

import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { formatDate, type IsoDate } from '@/lib/dates';
import { cn } from '@/lib/cn';
import { Calendar } from './Calendar';
import { FIELD_BOX, FieldFrame } from './Field';
import { PANEL } from './OptionList';
import { Popover } from './Popover';

type DateFieldProps = {
  label: string;
  value?: IsoDate;
  placeholder?: string;
  onChange: (value: IsoDate | undefined) => void;
  error?: string;
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
};

export function DateField({
  label,
  value,
  placeholder = 'дд.мм.рррр',
  onChange,
  error,
  hint,
  disabled,
  className,
}: DateFieldProps) {
  const id = useId();
  return (
    <FieldFrame label={label} htmlFor={id} error={error} errorId={`${id}-error`} hint={hint} className={className}>
      <Popover
        kind="dialog"
        label={label}
        trigger={(props, isOpen) => (
          <button
            {...props}
            id={id}
            type="button"
            disabled={disabled}
            aria-describedby={error ? `${id}-error` : undefined}
            data-open={isOpen}
            data-invalid={Boolean(error)}
            data-disabled={disabled}
            className={cn(FIELD_BOX, 'text-left text-13 max-lg:text-15')}
          >
            <span className={cn('grow', !value && 'text-ink-secondary')}>
              {value ? formatDate(value) : placeholder}
            </span>
            <Icon name="calendar" size={16} stroke={1.35} className="text-ink-secondary" />
          </button>
        )}
      >
        {(close) => (
          <div className={PANEL}>
            <Calendar
              mode="single"
              value={{ from: value }}
              onChange={({ from }) => {
                onChange(from);
                close();
              }}
            />
          </div>
        )}
      </Popover>
    </FieldFrame>
  );
}
