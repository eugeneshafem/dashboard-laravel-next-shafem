'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Checkbox } from '@/components/ui/Checkbox';
import { FIELD_BOX, FIELD_TEXT } from '@/components/ui/Field';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { flattenTree } from '@/lib/categoryTree';
import type { Category } from '@/types/catalog';

type CategoryPickerProps = {
  categories: Category[];
  chosen: ReadonlySet<string>;
  onToggle: (id: string) => void;
  /** Number of products next to every name. */
  counts?: Record<string, number>;
  /** menu: list under a filter; sheet: the same filter on a phone; form: framed list in a window. */
  look: 'menu' | 'sheet' | 'form';
};

const INDENT = 22;

/** Tree of categories with a search. */
export function CategoryPicker({ categories, chosen, onToggle, counts, look }: CategoryPickerProps) {
  const [search, setSearch] = useState('');
  const words = search.trim().toLowerCase();
  const nodes = flattenTree(categories).filter(({ category }) => category.name.uk.toLowerCase().includes(words));

  const rows = nodes.map(({ category: { id, name }, depth }) => {
    const isChosen = chosen.has(id);
    const style = { marginLeft: words ? 0 : depth * INDENT };
    const count = counts && <span className="text-12 text-ink-secondary max-lg:text-14">{counts[id] ?? 0}</span>;
    if (look === 'sheet') {
      return (
        <li key={id} className="border-b border-line last:border-b-0">
          <button
            type="button"
            aria-pressed={isChosen}
            onClick={() => onToggle(id)}
            className={cn(
              'flex h-12 w-full items-center gap-3.5 text-left text-15 -outline-offset-2',
              isChosen ? 'font-semibold' : 'font-medium',
            )}
          >
            <span className="grow" style={style}>
              {name.uk}
            </span>
            <span className="font-normal">{count}</span>
            {isChosen && <Icon name="check" size={18} className="text-accent" />}
          </button>
        </li>
      );
    }
    return (
      <li key={id} className={cn(look === 'form' && 'max-lg:border-b max-lg:border-line max-lg:last:border-b-0')}>
        <Checkbox
          checked={isChosen}
          onChange={() => onToggle(id)}
          className={cn(
            'w-full gap-2.5',
            look === 'menu' ? 'h-[38px] rounded-6 px-2.5 hover:bg-surface-hover' : 'h-[34px] max-lg:h-11 max-lg:gap-3',
          )}
          boxStyle={style}
        >
          <span className={cn('grow text-13 text-ink max-lg:text-15', look === 'menu' && 'font-medium')}>
            {name.uk}
          </span>
          {count}
        </Checkbox>
      </li>
    );
  });

  return (
    <div
      className={cn(
        'category-picker flex min-h-0 flex-col',
        look === 'form' ? 'gap-[18px] max-lg:gap-3' : look === 'sheet' && 'gap-3.5',
      )}
    >
      <label className={cn(FIELD_BOX, 'shrink-0', look === 'menu' && '!h-9')}>
        <Icon name="search" size={16} className="text-ink-secondary" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Знайти категорію"
          aria-label="Знайти категорію"
          className={cn(FIELD_TEXT, 'appearance-none')}
        />
      </label>
      <ul
        className={cn(
          look === 'menu' && 'max-h-[min(420px,55dvh)] overflow-y-auto',
          look === 'form' &&
            'lg:max-h-[min(320px,45dvh)] lg:overflow-y-auto lg:rounded-8 lg:border lg:border-line-field lg:px-3 lg:py-1.5',
        )}
      >
        {rows.length ? rows : <li className="px-2.5 py-3 text-13 text-ink-secondary">{TEXT.emptyTitle}</li>}
      </ul>
    </div>
  );
}
