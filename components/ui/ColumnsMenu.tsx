'use client';

import { useUrlState } from '@/hooks/useUrlState';
import { cn } from '@/lib/cn';
import type { Column } from '@/types/table';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { PANEL } from './OptionList';
import { Popover } from './Popover';

export type ColumnChoice = { key: string; title: string; isHidden?: boolean };

/** Which columns the table shows. The choice is kept in the address: ?columns=date,ttn */
export function useColumns(choices: readonly ColumnChoice[]) {
  const { params, update } = useUrlState();
  const chosen = params.get('columns')?.split(',');
  const isVisible = (key: string) => {
    const choice = choices.find((item) => item.key === key);
    return !choice || (chosen ? chosen.includes(key) : !choice.isHidden);
  };

  function toggle(key: string) {
    const isDefault = (item: ColumnChoice, isShown: boolean) => isShown === !item.isHidden;
    const next = choices.map((item) => ({ item, isShown: isVisible(item.key) !== (item.key === key) }));
    const shown = next.filter(({ isShown }) => isShown).map(({ item }) => item.key);
    const isSame = next.every(({ item, isShown }) => isDefault(item, isShown));
    update({ columns: isSame ? null : shown.join(',') || 'none', page: params.get('page') });
  }
  /**
   * Columns to show. CLIENT: when some are hidden, the first one does not take all the free space:
   * the columns share it, so the rest are not pressed to the right edge.
   */
  function pick<Row>(columns: Column<Row>[]): Column<Row>[] {
    const shown = columns.filter(({ key }) => isVisible(key));
    const isCut = choices.some(({ key, isHidden }) => !isHidden && !isVisible(key));
    return isCut ? shown.map((column) => ({ ...column, isFluid: false })) : shown;
  }
  return { isVisible, toggle, pick };
}

type ColumnsMenuProps = { choices: readonly ColumnChoice[]; className?: string };

export function ColumnsMenu({ choices, className }: ColumnsMenuProps) {
  const { isVisible, toggle } = useColumns(choices);
  return (
    <Popover
      kind="dialog"
      label="Колонки"
      placement="bottom-end"
      trigger={(props) => (
        <Button {...props} variant="secondary" icon="columns" className={className}>
          Колонки
        </Button>
      )}
    >
      <div className={cn(PANEL, 'columns-menu flex w-[220px] flex-col p-1.5')}>
        <p className="px-2.5 pb-1.5 pt-2 text-11.5 font-medium leading-[14px] text-ink-secondary">
          Показувати в таблиці
        </p>
        {choices.map((choice) => (
          <Checkbox
            key={choice.key}
            checked={isVisible(choice.key)}
            onChange={() => toggle(choice.key)}
            className="columns-menu__item h-9 gap-2.5 rounded-6 px-2.5 hover:bg-surface-hover"
          >
            <span className="text-13 font-medium text-ink">{choice.title}</span>
          </Checkbox>
        ))}
      </div>
    </Popover>
  );
}
