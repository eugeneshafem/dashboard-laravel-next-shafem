'use client';

import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'children'> & {
  /** Part of the group is selected. */
  isMixed?: boolean;
  /** The whole table cell is pressed, not only the box. The cell must be positioned. */
  isCell?: boolean;
  /** Shift of the box in a tree. */
  boxStyle?: CSSProperties;
  children?: ReactNode;
};

/** Without a visible caption pass aria-label. */
export function Checkbox({ isMixed = false, isCell, boxStyle, children, className, ...input }: CheckboxProps) {
  return (
    <label
      className={cn(
        'checkbox inline-flex items-center gap-2 align-middle text-12 text-ink-medium has-[:disabled]:opacity-50',
        !isCell && 'relative',
        className,
      )}
    >
      {/* Bigger press area than the box and the caption: the cell, a square around the box or a high row */}
      <span
        className={cn(
          'absolute',
          isCell && 'inset-0',
          !isCell && !children && '-inset-3',
          !isCell && Boolean(children) && '-left-3 right-0 top-1/2 h-8 min-h-full -translate-y-1/2 max-lg:h-9',
        )}
      />
      <span className="relative flex shrink-0" style={boxStyle}>
        <input
          type="checkbox"
          ref={(el) => {
            if (el) el.indeterminate = isMixed;
          }}
          className="peer relative size-4 appearance-none rounded-4 border border-line-check bg-white checked:border-accent checked:bg-accent indeterminate:border-accent indeterminate:bg-accent focus-visible:rounded-4 max-lg:size-5 max-lg:rounded-5"
          {...input}
        />
        <Icon
          name="checkSmall"
          className="pointer-events-none absolute inset-0 m-auto text-white opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-0"
        />
        <span className="pointer-events-none absolute inset-0 m-auto h-0.5 w-2 rounded-full bg-white opacity-0 peer-indeterminate:opacity-100" />
      </span>
      {children}
    </label>
  );
}
