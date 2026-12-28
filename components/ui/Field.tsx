'use client';

import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { cn } from '@/lib/cn';

export const FIELD_BOX = 'field flex h-10 w-full items-center gap-2.5 px-[13px] max-lg:h-11';
export const FIELD_TEXT =
  'w-full min-w-0 bg-transparent text-13 text-ink outline-none placeholder:text-ink-secondary placeholder:opacity-100 disabled:text-ink-secondary max-lg:text-16 max-lg:placeholder:text-15';

type FieldFrameProps = {
  label?: ReactNode;
  htmlFor?: string;
  error?: string;
  errorId?: string;
  /** Extra line under the field: a hint or a checkbox. */
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Label on top, error text below. */
export function FieldFrame({ label, htmlFor, error, errorId, hint, className, children }: FieldFrameProps) {
  return (
    <div className={cn('field-frame flex min-w-0 flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">
          {label}
        </label>
      )}
      {children}
      {error && (
        <p id={errorId} role="alert" className="text-12 font-medium leading-[15px] text-danger">
          {error}
        </p>
      )}
      {hint}
    </div>
  );
}

type TextFieldProps = Omit<ComponentProps<'input'>, 'prefix'> & {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  icon?: IconName;
  /** Grey text before the value: the constant part of an address. */
  prefix?: string;
  /** Unit after the value: ₴, %, шт. */
  unit?: string;
  /** Lower field inside a list of rows. */
  isSmall?: boolean;
  inputClassName?: string;
};

export function TextField({
  label,
  error,
  hint,
  icon,
  prefix,
  unit,
  isSmall,
  inputClassName,
  className,
  type,
  ...input
}: TextFieldProps) {
  const id = useId();
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <FieldFrame label={label} htmlFor={id} error={error} errorId={`${id}-error`} hint={hint} className={className}>
      <div className={cn(FIELD_BOX, isSmall && 'lg:!h-9')} data-invalid={Boolean(error)} data-disabled={input.disabled}>
        {icon && <Icon name={icon} size={16} className="text-ink-secondary" />}
        {prefix && <span className="shrink-0 text-ink-secondary">{prefix}</span>}
        <input
          id={id}
          type={isPassword && isVisible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(FIELD_TEXT, inputClassName)}
          {...input}
        />
        {unit && <span className="shrink-0 text-ink-secondary">{unit}</span>}
        {isPassword && (
          <button
            type="button"
            aria-label="Показати пароль"
            aria-pressed={isVisible}
            onClick={() => setIsVisible(!isVisible)}
            className="-m-2 p-2 text-ink-secondary"
          >
            <Icon name="eye" />
          </button>
        )}
      </div>
    </FieldFrame>
  );
}

type TextAreaProps = ComponentProps<'textarea'> & {
  label?: ReactNode;
  error?: string;
  hint?: ReactNode;
  /** One line that grows with the text. */
  isAuto?: boolean;
};

export function TextArea({ label, error, hint, isAuto, className, ...textarea }: TextAreaProps) {
  const id = useId();
  return (
    <FieldFrame label={label} htmlFor={id} error={error} errorId={`${id}-error`} hint={hint} className={className}>
      <div className="field flex" data-invalid={Boolean(error)} data-disabled={textarea.disabled}>
        <textarea
          id={id}
          rows={isAuto ? 1 : 3}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            FIELD_TEXT,
            'px-[13px] leading-[16px] max-lg:leading-[20px]',
            isAuto ? 'resize-none py-[11px] [field-sizing:content]' : 'min-h-[84px] resize-y py-3',
          )}
          {...textarea}
        />
      </div>
    </FieldFrame>
  );
}
