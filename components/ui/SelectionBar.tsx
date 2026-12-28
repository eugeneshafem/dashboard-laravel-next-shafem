'use client';

import type { ReactNode } from 'react';
import { BottomBar } from './BottomBar';
import { SelectionActions } from './Filters';

type SelectionBarProps = {
  count: number;
  /** Buttons before the red one: «Масові дії». With them the red one is only an icon. */
  children?: ReactNode;
  onRemove?: () => void;
  onClear: () => void;
};

/** Panel at the bottom of a phone while cards are selected. */
export function SelectionBar({ count, children, onRemove, onClear }: SelectionBarProps) {
  if (!count) return null;
  return (
    <BottomBar>
      <p className="grow text-14 font-semibold">Вибрано {count}</p>
      {children}
      <SelectionActions isCompact={Boolean(children)} onRemove={onRemove} onClear={onClear} />
    </BottomBar>
  );
}
