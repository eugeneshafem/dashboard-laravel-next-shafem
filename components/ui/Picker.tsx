'use client';

import { useId, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { FIELD_BOX, FIELD_TEXT } from './Field';
import { OptionDot, PANEL, type Option } from './OptionList';
import { Popover } from './Popover';

export type PickerOption = Option & {
  /** Already in the form: grey row with «Додано». */
  isUsed?: boolean;
};

type PickerListProps = {
  options: PickerOption[];
  value?: string;
  onSelect: (value: string) => void;
  hasSearch?: boolean;
  /** Several values with ticks. */
  chosen?: ReadonlySet<string>;
  /** «Створити характеристику» opens a page, «Додати нове значення» asks for a name. */
  create?: { label: string } & ({ href: string } | { onAdd: (name: string) => void });
};

type Look = 'menu' | 'sheet';

function PickerRows({ options, value, onSelect, hasSearch, chosen, look }: PickerListProps & { look: Look }) {
  const [search, setSearch] = useState('');
  const words = search.trim().toLowerCase();
  const found = options.filter(({ label }) => label.toLowerCase().includes(words));
  const isMenu = look === 'menu';
  const row = isMenu
    ? 'flex h-9 w-full items-center gap-2.5 rounded-6 px-2.5 text-left text-13 font-medium -outline-offset-2'
    : 'flex w-full items-center gap-3 text-left text-15 -outline-offset-2';

  return (
    <>
      {hasSearch && (
        <label className={cn(FIELD_BOX, 'shrink-0', isMenu && 'mb-0.5 !h-9')}>
          <Icon name="search" size={16} className="text-ink-secondary" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Знайти"
            aria-label="Знайти"
            className={cn(FIELD_TEXT, 'appearance-none')}
          />
        </label>
      )}
      <ul className={cn(isMenu && 'flex max-h-[min(300px,45dvh)] flex-col gap-0.5 overflow-y-auto')}>
        {found.map((option) => {
          const isSelected = option.value === value;
          return (
            <li key={option.value} className={cn(!isMenu && 'border-b border-line last:border-b-0')}>
              {chosen ? (
                <Checkbox
                  checked={chosen.has(option.value)}
                  onChange={() => onSelect(option.value)}
                  className={cn(row, isMenu ? chosen.has(option.value) && 'bg-surface-switch' : 'h-11')}
                >
                  <OptionDot option={option} className="size-4 max-lg:hidden" />
                  <span className="grow text-ink">{option.label}</span>
                </Checkbox>
              ) : (
                <button
                  type="button"
                  data-item
                  disabled={option.isUsed}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(option.value)}
                  className={cn(
                    row,
                    isMenu
                      ? 'fill [--fill:theme(colors.surface.hover)] disabled:text-ink-secondary'
                      : 'h-12 font-medium disabled:text-ink-secondary',
                    isSelected && (isMenu ? 'bg-surface-switch' : 'font-semibold'),
                  )}
                >
                  <OptionDot option={option} />
                  <span className="grow">{option.label}</span>
                  {option.isUsed && (
                    <span className="text-12 font-normal text-ink-secondary max-lg:text-14">Додано</span>
                  )}
                  {isSelected && <Icon name="check" size={isMenu ? undefined : 18} className="text-accent" />}
                </button>
              )}
            </li>
          );
        })}
        {!found.length && <li className="px-2.5 py-2 text-13 text-ink-secondary">{TEXT.emptyTitle}</li>}
      </ul>
    </>
  );
}

/** «Додати нове значення»: the button turns into a field. */
function CreateRow({ create, look }: { create: NonNullable<PickerListProps['create']>; look: Look }) {
  const [name, setName] = useState<string>();
  const isMenu = look === 'menu';

  if ('href' in create) {
    return isMenu ? (
      <Link href={create.href} target="_blank" className={CREATE}>
        <Icon name="plus" stroke={1.35} />
        {create.label}
      </Link>
    ) : (
      <Button variant="secondary" icon="plus" href={create.href} target="_blank" className="w-full">
        {create.label}
      </Button>
    );
  }
  if (name === undefined) {
    return isMenu ? (
      <button type="button" onClick={() => setName('')} className={CREATE}>
        <Icon name="plus" stroke={1.35} />
        {create.label}
      </button>
    ) : (
      <Button variant="secondary" icon="plus" onClick={() => setName('')} className="w-full">
        {create.label}
      </Button>
    );
  }
  const add = () => {
    if (name.trim()) create.onAdd(name.trim());
    setName(undefined);
  };
  return (
    <div className="flex w-full gap-2">
      <div className={cn(FIELD_BOX, 'min-w-0 grow', isMenu && '!h-9')}>
        <input
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            add();
          }}
          placeholder="Нове значення"
          aria-label="Нове значення"
          className={FIELD_TEXT}
        />
      </div>
      <Button onClick={add} className={cn(isMenu && '!h-9')}>
        Додати
      </Button>
    </div>
  );
}
const CREATE =
  'fill flex h-9 w-full items-center gap-2.5 rounded-6 px-2.5 text-left text-13 font-medium text-accent-text -outline-offset-2 [--fill:theme(colors.surface.hover)]';

type PickerSheetProps = PickerListProps & {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** Adds the chosen values. */
  onDone?: () => void;
};

/** The list in the bottom panel of a phone. */
export function PickerSheet({ isOpen, onClose, title, onDone, create, ...list }: PickerSheetProps) {
  const createRow = create && <CreateRow key={String(isOpen)} look="sheet" create={create} />;
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      actions={
        onDone ? (
          <Button disabled={!list.chosen?.size} onClick={onDone}>
            {`Додати вибрані (${list.chosen?.size ?? 0})`}
          </Button>
        ) : (
          createRow
        )
      }
    >
      <PickerRows look="sheet" {...list} />
      {onDone && createRow}
    </BottomSheet>
  );
}

type PickerFieldProps = PickerListProps & {
  /** Name for screen readers and the title of the bottom panel. */
  label: string;
  placeholder: string;
  /** Text of the field when it is not the name of the value: «Вибрано: 2». */
  caption?: string;
  disabled?: boolean;
  onDone?: () => void;
  /** Width of the list: as wide as the field when it is not set. */
  menuClassName?: string;
  className?: string;
};

/** Field with a list: under the field on a computer, in the bottom panel on a phone. */
export function PickerField({
  label,
  placeholder,
  caption,
  disabled,
  onDone,
  menuClassName,
  className,
  ...list
}: PickerFieldProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { options, value, onSelect, create } = list;
  const text = caption ?? options.find((option) => option.value === value)?.label;

  const field = (props: object, classes: string): ReactNode => (
    <button
      {...props}
      type="button"
      disabled={disabled}
      data-disabled={disabled}
      aria-label={`${label}: ${text ?? placeholder}`}
      className={cn(FIELD_BOX, 'text-left text-13 max-lg:text-15', classes, className)}
    >
      <span className={cn('min-w-0 grow truncate', !text && 'text-ink-secondary')}>{text ?? placeholder}</span>
      {!disabled && <Icon name="chevronDown" stroke={1.5} className="text-ink-secondary" />}
    </button>
  );

  return (
    <>
      <Popover
        kind="dialog"
        label={label}
        matchWidth
        trigger={(props, isMenuOpen) => field({ ...props, id, 'data-open': isMenuOpen }, '!h-9 max-lg:hidden')}
      >
        {(close) => (
          <div className={cn(PANEL, 'picker flex flex-col p-1.5', menuClassName)}>
            <PickerRows
              look="menu"
              {...list}
              onSelect={(next) => {
                onSelect(next);
                if (!list.chosen) close();
              }}
            />
            {create && (
              <div className="mt-1.5 border-t border-line pt-1.5">
                <CreateRow look="menu" create={create} />
              </div>
            )}
            {onDone && (
              <Button
                disabled={!list.chosen?.size}
                onClick={() => {
                  close();
                  onDone();
                }}
                className="!h-9"
              >
                {`Додати вибрані (${list.chosen?.size ?? 0})`}
              </Button>
            )}
          </div>
        )}
      </Popover>
      {field({ onClick: () => setIsOpen(true), 'aria-haspopup': 'dialog' }, 'lg:hidden')}
      <PickerSheet
        {...list}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
        onSelect={(next) => {
          onSelect(next);
          if (!list.chosen) setIsOpen(false);
        }}
        onDone={
          onDone &&
          (() => {
            setIsOpen(false);
            onDone();
          })
        }
      />
    </>
  );
}
