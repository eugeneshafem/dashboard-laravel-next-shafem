'use client';

import { useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';
import { PANEL } from '../OptionList';
import { Popover } from '../Popover';
import { TOOL } from './EditorTools';

const ROWS = 10;
const COLUMNS = 10;

/** CLIENT: size of a new table is chosen on a grid, as in WordPress. */
export function TablePicker({ onPick }: { onPick: (rows: number, columns: number) => void }) {
  const [size, setSize] = useState({ rows: 1, columns: 1 });

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    const shift = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[event.key];
    if (!shift) return;
    event.preventDefault();
    const rows = Math.min(ROWS, Math.max(1, size.rows + shift[0]));
    const columns = Math.min(COLUMNS, Math.max(1, size.columns + shift[1]));
    event.currentTarget.querySelectorAll('button')[(rows - 1) * COLUMNS + columns - 1].focus();
  }

  return (
    <Popover
      kind="dialog"
      label="Розмір таблиці"
      trigger={(props) => (
        <button {...props} type="button" aria-label="Таблиця" title="Таблиця" className={TOOL}>
          <Icon name="table" />
        </button>
      )}
    >
      {(close) => (
        <div className={cn(PANEL, 'table-picker flex flex-col gap-2.5 p-3.5')}>
          <span className="text-center text-13 font-medium leading-[16px]">
            {size.columns} × {size.rows}
          </span>
          <div className="grid grid-cols-10" onKeyDown={handleKey}>
            {Array.from({ length: ROWS * COLUMNS }, (_, index) => {
              const cell = { rows: Math.floor(index / COLUMNS) + 1, columns: (index % COLUMNS) + 1 };
              const isOn = cell.rows <= size.rows && cell.columns <= size.columns;
              const isLast = cell.rows === size.rows && cell.columns === size.columns;
              return (
                <button
                  key={index}
                  type="button"
                  tabIndex={isLast ? 0 : -1}
                  aria-label={`Стовпців: ${cell.columns}, рядків: ${cell.rows}`}
                  onPointerEnter={() => setSize(cell)}
                  onFocus={() => setSize(cell)}
                  onClick={() => {
                    close();
                    onPick(cell.rows, cell.columns);
                    setSize({ rows: 1, columns: 1 });
                  }}
                  className="p-px"
                >
                  <span
                    className={cn(
                      'block size-[22px] rounded-5 border max-lg:size-[27px]',
                      isOn ? 'border-accent bg-accent-light' : 'border-line-field bg-white',
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Popover>
  );
}
