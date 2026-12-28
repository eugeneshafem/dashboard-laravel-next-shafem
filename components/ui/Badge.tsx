'use client';

import type { ComponentProps, ReactNode } from 'react';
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
  forming: 'bg-status-forming text-status-progress-text',
  partial: 'bg-status-partial text-status-partial-text',
  failed: 'bg-status-failed text-status-failed-text',
  neutral: 'bg-surface-switch text-ink',
  quiet: 'bg-surface-switch text-ink-medium max-lg:text-ink',
  info: 'bg-info-bg text-info',
  error: 'bg-danger-light text-danger',
  accent: 'bg-accent-light text-accent-text',
  draft: 'border border-draft-line bg-draft-bg text-draft',
};

export type BadgeTone = keyof typeof TONES;

const BASE = 'badge inline-flex h-[22px] shrink-0 items-center whitespace-nowrap rounded-6 text-11.5 font-semibold';

/** Colours chosen by the manager on the status page. */
export type BadgeColors = { background: string; color: string };

type BadgeProps = { tone?: BadgeTone; colors?: BadgeColors; className?: string; children: ReactNode };

export function Badge({ tone, colors, className, children }: BadgeProps) {
  return (
    <span
      className={cn(BASE, tone === 'draft' ? 'px-2' : 'px-[9px]', tone && TONES[tone], className)}
      style={colors && { backgroundColor: colors.background, color: colors.color }}
    >
      {children}
    </span>
  );
}

/** Topic of an article and similar marks. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="tag inline-flex h-[22px] items-center rounded-5 bg-surface-switch px-2 text-11.5 font-medium max-lg:h-[25px] max-lg:rounded-6 max-lg:text-12 max-lg:font-semibold">
      {children}
    </span>
  );
}

export type StatusOption<Value extends string = string> = Option<Value> & {
  tone?: BadgeTone;
  colors?: BadgeColors;
};

type StatusSelectProps<Value extends string> = {
  options: readonly StatusOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  label: string;
  isTall?: boolean;
};

type StatusButtonProps = ComponentProps<'button'> & {
  status: StatusOption;
  label: string;
  /** Bigger text in the cards of requests. */
  isLarge?: boolean;
  /** Higher in a table of a computer: roles of users. */
  isTall?: boolean;
};

/** Coloured status with an arrow. Opens a list on a computer and the bottom panel on a phone. */
export function StatusButton({ status, label, isLarge, isTall, ...button }: StatusButtonProps) {
  return (
    <button
      type="button"
      aria-label={`${label}: ${status.label}`}
      className={cn(
        BASE,
        'relative gap-1 pl-[9px] pr-[7px] before:absolute before:-inset-2',
        isLarge && 'h-[23px] text-12.5',
        isTall && 'lg:h-[25px] lg:gap-1.5 lg:pl-2.5 lg:pr-2 lg:text-12',
        status.tone && TONES[status.tone],
      )}
      style={status.colors && { backgroundColor: status.colors.background, color: status.colors.color }}
      {...button}
    >
      {status.label}
      <Icon name="chevronDown" size={11} stroke={1.1} />
    </button>
  );
}

/** Coloured status that opens a list and can be changed right in the table. */
export function StatusSelect<Value extends string>({
  options,
  value,
  onChange,
  label,
  isTall,
}: StatusSelectProps<Value>) {
  const current = options.find((option) => option.value === value) ?? options[0];
  return (
    <Popover
      label={label}
      trigger={(props) => <StatusButton {...props} status={current} label={label} isTall={isTall} />}
    >
      {(close) => (
        <div className={cn(PANEL, 'min-w-[200px]')}>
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
