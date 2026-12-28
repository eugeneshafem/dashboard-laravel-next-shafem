'use client';

import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { cn } from '@/lib/cn';
import { OptionDot, type Option } from './OptionList';

const ROW = 'flex w-full items-center gap-3 border-b border-line text-left text-15 -outline-offset-2';

type SheetOptionsProps<Value extends string> = {
  options: readonly Option<Value>[];
  value?: Value;
  onSelect: (value: Value) => void;
};

/** Values in the bottom panel: status, payment. */
export function SheetOptions<Value extends string>({ options, value, onSelect }: SheetOptionsProps<Value>) {
  return (
    <ul className="sheet-options">
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <li key={option.value} className="group/row">
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(option.value)}
              className={cn(
                ROW,
                'group-last/row:border-b-0',
                option.hint ? 'h-[58px]' : 'h-12',
                isSelected ? 'font-semibold' : 'font-medium',
              )}
            >
              <OptionDot option={option} className="size-2.5" />
              <span className="grow leading-[19px]">
                {option.label}
                {option.hint && (
                  <span className="block text-13 font-normal leading-[16px] text-ink-secondary">{option.hint}</span>
                )}
              </span>
              {isSelected && <Icon name="check" size={18} className="text-accent" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export type SheetAction = { label: string; icon?: IconName; hasNext?: boolean; onSelect: () => void };

/** Actions in the bottom panel: «Масові дії». */
export function SheetActions({ actions }: { actions: SheetAction[] }) {
  return (
    <ul className="sheet-actions">
      {actions.map((action) => (
        <li key={action.label}>
          <button type="button" onClick={action.onSelect} className={cn(ROW, 'h-[52px] gap-3.5 font-medium')}>
            {action.icon && <Icon name={action.icon} size={20} stroke={1.5} />}
            <span className="grow">{action.label}</span>
            {action.hasNext && <Icon name="arrowRight" size={16} className="text-ink-medium" />}
          </button>
        </li>
      ))}
    </ul>
  );
}
