'use client';

import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';
import { OptionList, PANEL, type Option } from './OptionList';
import { Popover } from './Popover';

const TONES = {
  new: 'bg-status-new text-status-new-text',
  progress: 'bg-status-progress text-status-progress-text',
  sent: 'bg-status-sent text-status-sent-text',
  done: 'bg-status-done text-white',
  cancelled: 'bg-danger text-white',
  partial: 'bg-status-partial text-status-partial-text',
  failed: 'bg-status-failed text-status-failed-text',
  neutral: 'bg-surface-switch text-ink',
  accent: 'bg-accent-light text-accent-text',
  draft: 'border border-draft-line bg-draft-bg text-draft',
};

export type BadgeTone = keyof typeof TONES;

const BASE = 'badge inline-flex h-[22px] shrink-0 items-center whitespace-nowrap rounded-6 text-11.5 font-semibold';

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return <span className={cn(BASE, tone === 'draft' ? 'px-2' : 'px-[9px]', TONES[tone])}>{children}</span>;
}

/** Topic of an article and similar marks. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="tag inline-flex h-[22px] items-center rounded-5 bg-surface-switch px-2 text-11.5 font-medium">
      {children}
    </span>
  );
}

export type StatusOption<Value extends string = string> = Option<Value> & { tone: BadgeTone };

type StatusSelectProps<Value extends string> = {
  options: readonly StatusOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  label: string;
};

/** Coloured status that opens a list and can be changed right in the table. */
export function StatusSelect<Value extends string>({ options, value, onChange, label }: StatusSelectProps<Value>) {
  const current = options.find((option) => option.value === value) ?? options[0];
  return (
    <Popover
      label={label}
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`${label}: ${current.label}`}
          className={cn(BASE, 'relative gap-1 pl-[9px] pr-[7px] before:absolute before:-inset-2', TONES[current.tone])}
        >
          {current.label}
          <Icon name="chevronDown" size={11} stroke={1.1} />
        </button>
      )}
    >
      {(close) => (
        <div className={PANEL}>
          <OptionList
            options={options}
            value={value}
            onSelect={(next) => {
              onChange(next);
              close();
            }}
          />
        </div>
      )}
    </Popover>
  );
}

/** UA RU EN: green when the translation exists, yellow when it does not. */
export function TranslationBadges({ translated }: { translated: readonly ('UA' | 'RU' | 'EN')[] }) {
  return (
    <span className="translation-badges inline-flex gap-1">
      {(['UA', 'RU', 'EN'] as const).map((code) => {
        const isReady = translated.includes(code);
        return (
          <span
            key={code}
            title={isReady ? undefined : 'Немає перекладу'}
            className={cn(
              'flex h-[19px] w-7 items-center justify-center rounded-4 border text-10.5 font-semibold',
              isReady
                ? 'border-accent-light bg-accent-light text-accent-text'
                : 'border-draft-line bg-draft-bg text-draft',
            )}
          >
            {code}
          </span>
        );
      })}
    </span>
  );
}
