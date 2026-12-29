'use client';

import type { TableState } from '@/hooks/useTableCells';
import { cn } from '@/lib/cn';
import type { Option } from '../OptionList';
import { ColorTool, Separator, TOOL_BAR, ToolSelect } from './EditorTools';

export type TableAction =
  | 'row-above'
  | 'row-below'
  | 'row-remove'
  | 'column-left'
  | 'column-right'
  | 'column-remove'
  | 'choose-row'
  | 'choose-column'
  | 'choose-table'
  | 'merge'
  | 'split'
  | 'header'
  | 'clear'
  | 'no-color'
  | 'remove';

const ROW: Option<TableAction>[] = [
  { value: 'row-above', label: 'Додати рядок вище' },
  { value: 'row-below', label: 'Додати рядок нижче' },
  { value: 'choose-row', label: 'Виділити рядок' },
  { value: 'row-remove', label: 'Видалити рядок' },
];
const COLUMN: Option<TableAction>[] = [
  { value: 'column-left', label: 'Додати стовпець ліворуч' },
  { value: 'column-right', label: 'Додати стовпець праворуч' },
  { value: 'choose-column', label: 'Виділити стовпець' },
  { value: 'column-remove', label: 'Видалити стовпець' },
];
const TABLE: Option<TableAction>[] = [
  { value: 'choose-table', label: 'Виділити всі клітинки' },
  { value: 'clear', label: 'Очистити клітинки' },
  { value: 'no-color', label: 'Прибрати колір клітинок' },
  { value: 'remove', label: 'Видалити таблицю' },
];
const TEXT_TOOL =
  'fill flex h-[27px] shrink-0 items-center rounded-5 px-2 text-12 font-medium disabled:opacity-40 [--fill:theme(colors.surface.switch)]';

type TableBarProps = {
  /** Nothing when the cursor is outside a table. */
  state: TableState | null;
  isPicking: boolean;
  onPicking: (isPicking: boolean) => void;
  onAction: (action: TableAction) => void;
  onColor: (color: string) => void;
};

/** Tools of a table. The row stands while the text has a table, so nothing jumps under the cursor. */
export function TableBar({ state, isPicking, onPicking, onAction, onColor }: TableBarProps) {
  const disabled = !state;
  const count = state?.count ?? 0;
  const act = (value: string) => onAction(value as TableAction);
  return (
    <div role="toolbar" aria-label="Таблиця" className={cn('table-bar', TOOL_BAR, 'bg-surface')}>
      <ToolSelect label="Рядок" options={ROW} onSelect={act} disabled={disabled} className="bg-white" />
      <ToolSelect label="Стовпець" options={COLUMN} onSelect={act} disabled={disabled} className="bg-white" />
      <ToolSelect label="Таблиця" options={TABLE} onSelect={act} disabled={disabled} className="bg-white" />
      <span className="max-lg:hidden">
        <Separator />
      </span>
      <button
        type="button"
        disabled={count < 2}
        title="Виділіть кілька клітинок"
        onClick={() => onAction('merge')}
        className={TEXT_TOOL}
      >
        Об’єднати
      </button>
      <button type="button" disabled={!state?.canSplit} onClick={() => onAction('split')} className={TEXT_TOOL}>
        Розділити
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={Boolean(state?.hasHeader)}
        title="Перший рядок — заголовок"
        onClick={() => onAction('header')}
        className={cn(TEXT_TOOL, state?.hasHeader && 'bg-accent-light text-accent-text')}
      >
        Заголовок
      </button>
      <ColorTool icon="marker" label="Колір клітинок" onPick={onColor} disabled={disabled} />
      {/* With a mouse the cells are chosen by dragging */}
      <button
        type="button"
        disabled={disabled}
        aria-pressed={isPicking}
        onClick={() => onPicking(!isPicking)}
        className={cn(TEXT_TOOL, 'lg:[@media(hover:hover)]:hidden', isPicking && 'bg-accent-light text-accent-text')}
      >
        Вибрати кілька
      </button>
      <span className="ml-auto text-12 text-ink-secondary" aria-live="polite">
        {disabled ? 'Натисніть клітинку' : isPicking && count < 2 ? 'Торкніться останньої' : `Клітинок: ${count}`}
      </span>
    </div>
  );
}
