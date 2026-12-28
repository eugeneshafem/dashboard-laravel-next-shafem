'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { Icon } from '@/components/icons/Icon';
import { SETTINGS } from '@/config/settings';
import { cn } from '@/lib/cn';
import { BottomSheet } from './BottomSheet';
import { PANEL } from './OptionList';
import { SheetOptions } from './SheetList';

export type TextTag = { key: string; label: string; /** Where the value comes from. */ source: string };

type TagTextFieldProps = {
  label: string;
  tags: readonly TextTag[];
  /** Tags stand in braces: «{h1} купити в Україні {site}» */
  value: string;
  onChange: (value: string) => void;
};

/** Green tag with the name of a value. */
export const TAG_LOOK =
  'inline-flex h-[23px] shrink-0 items-center gap-1.5 rounded-5 bg-accent-light px-2 text-12 font-semibold text-accent-text';

const isPhone = () => window.matchMedia(`(max-width: ${SETTINGS.breakpointLg - 1}px)`).matches;

/** One line of text with ready tags inside. The list of tags opens under the field, on a phone in the bottom panel. */
export function TagTextField({ label, tags, value, onChange }: TagTextFieldProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  /** Where the next tag goes: number of the text part and the place in it. */
  const caret = useRef({ part: 0, at: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Always text, tag, text … tag, text: even parts are typed, odd ones are tags
  const parts = value.split(new RegExp(`(\\{(?:${tags.map(({ key }) => key).join('|')})\\})`));
  const last = parts.length - 1;

  const inputs = () => [...(box.current?.querySelectorAll('input') ?? [])];
  function focus(part: number, at: number) {
    const input = inputs()[part / 2];
    input?.focus();
    input?.setSelectionRange(at, at);
  }
  const setPart = (part: number, text: string) => onChange(parts.with(part, text).join(''));

  function removeTag(part: number) {
    const before = parts[part - 1];
    const after = before.endsWith(' ') ? parts[part + 1].replace(/^ /, '') : parts[part + 1];
    flushSync(() => onChange([...parts.slice(0, part - 1), before + after, ...parts.slice(part + 2)].join('')));
    if (!isPhone()) focus(part - 1, before.length);
  }

  function insert(key: string) {
    const { at } = caret.current;
    const part = Math.min(caret.current.part, last);
    const text = parts[part];
    let before = text.slice(0, at);
    let after = text.slice(at);
    if ((before || part > 0) && !before.endsWith(' ')) before += ' ';
    if ((after || part < last) && !after.startsWith(' ')) after = ` ${after}`;
    flushSync(() => {
      onChange(parts.with(part, `${before}{${key}}${after}`).join(''));
      setIsOpen(false);
      setIsSheetOpen(false);
    });
    focus(part + 2, Math.min(after.length, 1));
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>, part: number) {
    const { selectionStart: start, selectionEnd: end } = event.currentTarget;
    const isStart = start === 0 && end === 0;
    const isEnd = start === parts[part].length && start === end;
    const { key } = event;
    if (key === 'Backspace' && isStart && part > 0) removeTag(part - 1);
    else if (key === 'Delete' && isEnd && part < last) removeTag(part + 1);
    else if (key === 'ArrowLeft' && isStart && part > 0) focus(part - 2, parts[part - 2].length);
    else if (key === 'ArrowRight' && isEnd && part < last) focus(part + 2, 0);
    else if (key === 'Escape' && isOpen) setIsOpen(false);
    else if ((key === 'ArrowDown' || key === 'ArrowUp') && !isPhone()) {
      setIsOpen(true);
      if (isOpen) setActive((active + (key === 'ArrowDown' ? 1 : -1) + tags.length) % tags.length);
    } else if (key === 'Enter' && isOpen) insert(tags[active].key);
    else return;
    event.preventDefault();
  }

  function open() {
    if (isPhone()) return;
    setActive(0);
    setIsOpen(true);
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="tag-text-field relative min-w-0"
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setIsOpen(false)}
    >
      {/* Mouse only: a press on the empty place of the field. With the keyboard every part is reached by itself */}
      <div
        ref={box}
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          if (isPhone()) return;
          focus(last, parts[last].length);
          open();
        }}
        onClick={(event) => {
          // On a phone a press on a tag opens the list too: a full field has no empty place
          if ((event.target as HTMLElement).closest('input, button') || !isPhone()) return;
          caret.current = { part: last, at: parts[last].length };
          setIsSheetOpen(true);
        }}
        className="field flex min-h-[42px] flex-wrap items-center gap-y-1.5 py-2 pl-[9px] pr-[13px] max-lg:min-h-[46px] max-lg:pl-[11px]"
      >
        {parts.map((part, index) => {
          if (index % 2) {
            const tag = tags.find(({ key }) => `{${key}}` === part)!;
            return (
              <span key={index} className={cn(TAG_LOOK, 'max-lg:h-7 max-lg:rounded-6 max-lg:text-12.5')}>
                {tag.label}
                <button
                  type="button"
                  aria-label={`Прибрати ${tag.label}`}
                  onClick={() => removeTag(index)}
                  className="relative p-0.5 before:absolute before:-inset-2"
                >
                  <Icon name="close" size={11} stroke={1.5} />
                </button>
              </span>
            );
          }
          return (
            <span
              key={index}
              className={cn(
                'relative h-[23px] max-w-full whitespace-pre text-13 leading-[23px] max-lg:h-7 max-lg:text-16 max-lg:leading-7',
                index === last && 'shrink-0 grow max-lg:grow-0',
                // The empty part at the end takes no place, or it would move to a new line
                index === last && !part ? 'min-w-0' : 'min-w-1.5 px-[1.5px]',
                index === 0 && !part && last > 0 && '-ml-1.5',
                // An empty part lets the press through to the field: on a phone it opens the tags
                !part.trim() && 'max-lg:pointer-events-none',
              )}
            >
              {/* Keeps the width of the text for the field above it */}
              <span aria-hidden="true" className="invisible">
                {part}
              </span>
              <input
                value={part}
                role="combobox"
                aria-label={`${label}, текст ${index / 2 + 1}`}
                aria-expanded={isOpen}
                aria-controls={isOpen ? id : undefined}
                aria-activedescendant={isOpen ? `${id}-${active}` : undefined}
                autoComplete="off"
                onFocus={open}
                onClick={open}
                onSelect={({ currentTarget }) =>
                  (caret.current = { part: index, at: currentTarget.selectionEnd ?? part.length })
                }
                onChange={(event) => setPart(index, event.target.value)}
                onKeyDown={(event) => handleKey(event, index)}
                className="absolute inset-y-0 left-0 w-full min-w-1.5 bg-transparent px-[1.5px] caret-accent outline-none"
              />
            </span>
          );
        })}
      </div>
      {isOpen && (
        <ul
          id={id}
          role="listbox"
          aria-label="Вставити тег"
          className={cn(
            PANEL,
            'absolute left-0 top-full z-10 mt-1.5 flex w-full max-w-[380px] flex-col gap-0.5 p-1.5 max-lg:hidden',
          )}
        >
          {tags.map(({ key, label: name, source }, index) => (
            <li
              key={key}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              onPointerEnter={() => setActive(index)}
              // The cursor stays in the text
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => insert(key)}
              className={cn(
                'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-6 px-2.5 py-1 text-13 font-semibold leading-[16px]',
                index === active && 'bg-surface-switch',
              )}
            >
              <span className="whitespace-nowrap">{name}</span>
              <span className="text-12.5 font-normal leading-[15px] text-ink-secondary">{source}</span>
            </li>
          ))}
        </ul>
      )}
      <BottomSheet
        isOpen={isSheetOpen}
        onClose={() => {
          flushSync(() => setIsSheetOpen(false));
          focus(last, parts[last].length);
        }}
        title="Вставити тег"
      >
        <SheetOptions
          options={tags.map(({ key, label: name, source }) => ({ value: key, label: name, hint: source }))}
          onSelect={insert}
        />
      </BottomSheet>
    </div>
  );
}
