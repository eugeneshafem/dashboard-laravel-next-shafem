'use client';

import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { FIELD_BOX, FieldFrame } from './Field';
import type { Option } from './OptionList';
import { SheetOptions } from './SheetList';

export type SheetFilter = {
  /** Key in the address. */
  key: string;
  title: string;
  value: string;
} & (
  | { options: readonly Option[] }
  /** A list of its own, for example a tree. */
  | { caption: string; render: (draft: string, setDraft: (value: string) => void) => ReactNode }
);

type FilterSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  filters: SheetFilter[];
  /** Number of found records for the green button. */
  found: number;
  onFilter: (values: Record<string, string | null>) => void;
};

/** Filters of a table on a phone: the list of filters, then the values of one of them. */
export function FilterSheet({ isOpen, onClose, filters, found, onFilter }: FilterSheetProps) {
  const [openedKey, setOpenedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const filter = filters.find(({ key }) => key === openedKey);
  const back = () => setOpenedKey(null);

  function close() {
    back();
    onClose();
  }

  const captionOf = (item: SheetFilter) =>
    'options' in item ? item.options.find(({ value }) => value === item.value)?.label : item.caption;

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={close}
      title={filter?.title ?? TEXT.filters}
      actions={
        filter ? (
          <>
            <Button variant="secondary" onClick={back}>
              {TEXT.prev}
            </Button>
            <Button
              onClick={() => {
                onFilter({ [filter.key]: draft });
                back();
              }}
            >
              {TEXT.apply}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={() => onFilter(Object.fromEntries(filters.map(({ key }) => [key, null])))}
            >
              {TEXT.reset}
            </Button>
            <Button onClick={close}>{`${TEXT.show} ${found}`}</Button>
          </>
        )
      }
    >
      {filter ? (
        'options' in filter ? (
          <SheetOptions
            options={filter.options.map(({ value, label }) => ({ value, label }))}
            value={draft}
            onSelect={setDraft}
          />
        ) : (
          filter.render(draft, setDraft)
        )
      ) : (
        filters.map((item) => (
          <FieldFrame key={item.key} label={item.title} htmlFor={`filter-${item.key}`}>
            <button
              id={`filter-${item.key}`}
              type="button"
              onClick={() => {
                setDraft(item.value);
                setOpenedKey(item.key);
              }}
              className={cn(FIELD_BOX, 'text-left text-15')}
            >
              <span className="min-w-0 grow truncate">{captionOf(item)}</span>
              <Icon name="chevronDown" stroke={1.5} className="text-ink-secondary" />
            </button>
          </FieldFrame>
        ))
      )}
    </BottomSheet>
  );
}
