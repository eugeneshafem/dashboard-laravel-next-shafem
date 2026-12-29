'use client';

import { useRef } from 'react';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { FIELD_TEXT } from './Field';

type SearchBoxProps = {
  value: string;
  onChange: (value: string) => void;
  /** Also the name of the field for screen readers. */
  placeholder: string;
  isInvalid?: boolean;
  /** Id of the error text under the field. */
  errorId?: string;
  className?: string;
};

/**
 * Search field of the whole panel. CLIENT: a cross on the right clears the typed text.
 * After a mouse the field keeps the focus, after a finger it loses it, so the keyboard of a phone does not open again.
 */
export function SearchBox({ value, onChange, placeholder, isInvalid, errorId, className }: SearchBoxProps) {
  const input = useRef<HTMLInputElement>(null);
  const isTouch = useRef(false);
  return (
    <label
      className={cn('search-box field flex h-10 items-center gap-2.5 px-[13px] max-lg:h-11', className)}
      data-invalid={isInvalid}
    >
      <Icon name="search" size={16} className="text-ink-secondary" />
      <input
        ref={input}
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(FIELD_TEXT, 'appearance-none text-ellipsis')}
      />
      {value && (
        <button
          type="button"
          aria-label={TEXT.clearSearch}
          onPointerDown={(event) => {
            isTouch.current = event.pointerType === 'touch';
          }}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            onChange('');
            if (isTouch.current) input.current?.blur();
            else input.current?.focus();
            isTouch.current = false;
          }}
          className="search-box__clear relative -mr-1 shrink-0 rounded-5 text-ink-secondary transition-colors before:absolute before:-inset-3 hover:text-ink"
        >
          <Icon name="close" size={18} stroke={1.5} />
        </button>
      )}
    </label>
  );
}
