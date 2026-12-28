'use client';

import { useId, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

export type SeoTag = {
  key: string;
  label: string;
  /** Where the value comes from: «поле «Назва»». */
  source: ReactNode;
};

export type SeoValue = { tags: string[]; text: string };

type SeoTagFieldProps = {
  label: string;
  tags: readonly SeoTag[];
  value: SeoValue;
  onChange: (value: SeoValue) => void;
};

/** SEO field: ready tags that the site fills in, and free text after them. */
export function SeoTagField({ label, tags, value, onChange }: SeoTagFieldProps) {
  const id = useId();
  return (
    <div className="seo-tag-field flex flex-col gap-[9px]">
      <label htmlFor={id} className="text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">
        {label}
      </label>
      <div className="field flex min-h-[42px] flex-wrap items-center gap-[7px] py-[7px] pl-[9px] pr-[13px]">
        {value.tags.map((key) => {
          const tag = tags.find((item) => item.key === key);
          return (
            tag && (
              <span
                key={key}
                className="flex h-[26px] items-center gap-1.5 rounded-6 bg-accent-light pl-[9px] pr-[7px] text-12 font-semibold text-accent-text"
              >
                {tag.label}
                <button
                  type="button"
                  aria-label={`Прибрати ${tag.label}`}
                  onClick={() => onChange({ ...value, tags: value.tags.filter((item) => item !== key) })}
                  className="relative before:absolute before:-inset-2"
                >
                  <Icon name="close" size={11} stroke={1.5} />
                </button>
              </span>
            )
          );
        })}
        <input
          id={id}
          value={value.text}
          onChange={(event) => onChange({ ...value, text: event.target.value })}
          className="h-[26px] min-w-24 flex-1 bg-transparent text-13 caret-accent outline-none max-lg:text-16"
        />
      </div>
      <ul className="flex flex-col gap-1.5 max-lg:gap-2.5">
        {tags.map((tag) => {
          const isUsed = value.tags.includes(tag.key);
          return (
            <li key={tag.key} className="flex items-center gap-[9px]">
              <button
                type="button"
                disabled={isUsed}
                aria-label={`Додати ${tag.label}`}
                onClick={() => onChange({ ...value, tags: [...value.tags, tag.key] })}
                className={cn(
                  'flex h-[26px] shrink-0 items-center gap-[5px] rounded-full border pl-2 pr-2.5 text-12 font-medium max-lg:h-7 max-lg:rounded-6 max-lg:font-semibold',
                  isUsed
                    ? 'border-surface-switch bg-surface-switch text-ink-secondary'
                    : 'fill border-line-field bg-white [--fill:theme(colors.surface.hover)]',
                )}
              >
                <Icon name="plus" size={11} stroke={1.5} />
                {tag.label}
              </button>
              <span className="text-12.5 leading-[15px] text-ink-medium">{tag.source}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
