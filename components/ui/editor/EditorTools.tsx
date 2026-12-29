'use client';

import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { cn } from '@/lib/cn';
import { OptionList, PANEL, type Option } from '../OptionList';
import { Popover } from '../Popover';

export type Tool = { icon: IconName; label: string; command: string; value?: string };

export const TOOL =
  'fill relative flex size-[27px] shrink-0 items-center justify-center rounded-5 disabled:opacity-40 [--fill:theme(colors.surface.switch)]';
export const TOOL_BAR = 'flex min-h-[38px] flex-wrap items-center gap-[3px] border-b border-line px-2.5 py-[5px]';

export const Separator = () => <span className="h-[18px] w-px shrink-0 bg-line-field" />;

/** Row of buttons with icons: bold, lists, alignment. */
export function Tools({ tools, onRun }: { tools: Tool[]; onRun: (command: string, value?: string) => void }) {
  return tools.map((tool) => (
    <button
      key={tool.label}
      type="button"
      aria-label={tool.label}
      title={tool.label}
      onClick={() => onRun(tool.command, tool.value)}
      className={TOOL}
    >
      <Icon name={tool.icon} />
    </button>
  ));
}

type ColorToolProps = { icon: IconName; label: string; onPick: (color: string) => void; disabled?: boolean };

export function ColorTool({ icon, label, onPick, disabled }: ColorToolProps) {
  return (
    <label title={label} className={cn(TOOL, disabled && 'opacity-40')}>
      <Icon name={icon} />
      <input
        type="color"
        aria-label={label}
        disabled={disabled}
        onChange={(event) => onPick(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
      />
    </label>
  );
}

type ToolSelectProps = {
  label: string;
  options: Option[];
  /** Without a value it is a menu of actions with its own name on the button. */
  value?: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

export function ToolSelect({ label, options, value, onSelect, disabled, className }: ToolSelectProps) {
  const current = options.find((option) => option.value === value)?.label;
  return (
    <Popover
      label={label}
      matchWidth
      trigger={(props) => (
        <button
          {...props}
          type="button"
          disabled={disabled}
          aria-label={current ? `${label}: ${current}` : label}
          className={cn(
            'flex h-[27px] shrink-0 items-center gap-1 rounded-5 border border-line-field pl-[9px] pr-2 text-12 font-medium disabled:opacity-40',
            className,
          )}
        >
          <span className="min-w-0 grow truncate text-left">{current ?? label}</span>
          <Icon name="chevronDown" size={11} stroke={1.5} className="shrink-0 text-ink-secondary" />
        </button>
      )}
    >
      {(close) => (
        <div className={PANEL}>
          <OptionList
            options={options}
            value={value}
            onSelect={(next) => {
              close();
              onSelect(next);
            }}
          />
        </div>
      )}
    </Popover>
  );
}
