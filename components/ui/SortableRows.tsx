'use client';

import type { ReactNode } from 'react';
import { useDragSort } from '@/hooks/useDragSort';
import { cn } from '@/lib/cn';
import { moveTo } from '@/lib/list';
import { Button } from './Button';
import { DragHandle } from './DragHandle';
import { IconButton } from './IconButton';

type SortableRowsProps<Item extends { id: string }> = {
  items: Item[];
  onChange: (items: Item[]) => void;
  /** Name of a row for the handle and the delete button. */
  name: (item: Item) => string;
  /** Fields of a row. */
  children: (item: Item) => ReactNode;
  addLabel: string;
  onAdd: () => void;
  /** On a phone the rows can be moved too and have captions above. */
  mobileLabel?: (item: Item) => string;
};

/** Short rows with fields that are added, deleted and moved: phones, social networks, working hours. */
export function SortableRows<Item extends { id: string }>({
  items,
  onChange,
  name,
  children,
  addLabel,
  onAdd,
  mobileLabel,
}: SortableRowsProps<Item>) {
  const sort = useDragSort((id, overId) => onChange(moveTo(items, id, overId)));
  return (
    <div className="sortable-rows flex flex-col gap-3 max-lg:gap-3.5">
      {items.length > 0 && (
        <ul data-sort-list className="flex flex-col gap-3 max-lg:gap-3.5">
          {items.map((item) => (
            <li
              key={item.id}
              {...sort.rowProps(item.id)}
              className="flex items-start gap-3 bg-white max-lg:flex-wrap max-lg:gap-x-2 max-lg:gap-y-1.5"
            >
              {mobileLabel && (
                <span className="basis-full text-13 font-medium leading-[16px] text-ink-medium lg:hidden">
                  {mobileLabel(item)}
                </span>
              )}
              <DragHandle
                name={name(item)}
                {...sort.handleProps(item.id)}
                className={cn('h-10 items-center max-lg:h-11 max-lg:w-[18px]', !mobileLabel && 'max-lg:hidden')}
              />
              <div className="flex min-w-0 flex-1 gap-3 max-lg:gap-2">{children(item)}</div>
              <IconButton
                icon="trash"
                tone="danger"
                label={`Видалити: ${name(item)}`}
                onClick={() => onChange(items.filter((other) => other !== item))}
                className="lg:my-px"
              />
            </li>
          ))}
        </ul>
      )}
      <Button variant="secondary" icon="plus" onClick={onAdd} className="self-start max-lg:self-stretch">
        {addLabel}
      </Button>
    </div>
  );
}
