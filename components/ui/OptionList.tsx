import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { cn } from '@/lib/cn';

const DOTS = {
  green: 'bg-status-done',
  yellow: 'bg-status-new',
  grey: 'bg-ink-muted',
  red: 'bg-danger',
};

export type Option<Value extends string = string> = {
  value: Value;
  label: string;
  dot?: keyof typeof DOTS;
  icon?: IconName;
};

type OptionListProps<Value extends string> = {
  options: readonly Option<Value>[];
  value?: Value;
  onSelect: (value: Value) => void;
  /** Tick next to the chosen value, as in filters. */
  hasCheck?: boolean;
  className?: string;
};

export const PANEL = 'rounded-10 border border-line-field bg-white shadow-pop';

/** White card with the values of a drop-down list. */
export function OptionList<Value extends string>({
  options,
  value,
  onSelect,
  hasCheck,
  className,
}: OptionListProps<Value>) {
  return (
    <div className={cn('option-list flex max-h-[min(420px,60dvh)] flex-col gap-0.5 overflow-y-auto p-1.5', className)}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={isSelected}
            data-item
            onClick={() => onSelect(option.value)}
            className={cn(
              'option-list__item fill flex h-9 shrink-0 items-center gap-2.5 rounded-6 px-2.5 text-left text-13 -outline-offset-2 [--fill:theme(colors.surface.hover)] max-lg:h-11 max-lg:text-15',
              isSelected ? 'bg-surface-switch' : 'font-medium',
              isSelected && (hasCheck ? 'font-semibold' : 'font-medium'),
            )}
          >
            {option.dot && <span className={cn('size-2 shrink-0 rounded-full', DOTS[option.dot])} />}
            {option.icon && <Icon name={option.icon} size={16} className="text-ink-medium" />}
            <span className="grow whitespace-nowrap">{option.label}</span>
            {hasCheck && isSelected && <Icon name="check" className="text-accent" />}
          </button>
        );
      })}
    </div>
  );
}
