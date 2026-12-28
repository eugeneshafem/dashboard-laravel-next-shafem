'use client';

import { useState, type PointerEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useDragSort } from '@/hooks/useDragSort';
import { moveTo } from '@/lib/list';
import { Button } from './Button';
import { DragHandle } from './DragHandle';
import { IconButton } from './IconButton';
import { ProductPhoto } from './ProductPhoto';

type SortableBlocksProps<Item extends { id: string }> = {
  items: Item[];
  onChange: (items: Item[]) => void;
  /** Heading of a block. */
  title: (item: Item) => string;
  photo?: (item: Item) => string | undefined;
  /** Fields of the opened block. */
  children: (item: Item) => ReactNode;
  addLabel: string;
  create: () => Item;
};

/** Until the row lands on its place after a drop, ms. */
const LANDING = 200;

/** Blocks that open one at a time and change places: slides, questions. */
export function SortableBlocks<Item extends { id: string }>({
  items,
  onChange,
  title,
  photo,
  children,
  addLabel,
  create,
}: SortableBlocksProps<Item>) {
  const [openId, setOpenId] = useState<string | undefined>(items[0]?.id);
  const sort = useDragSort((id, overId) => onChange(moveTo(items, id, overId)));

  /** An opened block is too tall to be dragged: it closes for this time. The list keeps its height, so the page does not jump. */
  function handleProps(id: string) {
    const { onPointerDown, onKeyDown } = sort.handleProps(id);
    return {
      onKeyDown,
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        const list = event.currentTarget.closest<HTMLElement>('[data-sort-list]');
        if (list && id === openId && !event.button) {
          list.style.minHeight = `${list.offsetHeight}px`;
          flushSync(() => setOpenId(undefined));
          const controller = new AbortController();
          const reopen = () => {
            controller.abort();
            setTimeout(() => {
              setOpenId((current) => current ?? id);
              list.style.minHeight = '';
            }, LANDING);
          };
          window.addEventListener('pointerup', reopen, { signal: controller.signal });
          window.addEventListener('pointercancel', reopen, { signal: controller.signal });
        }
        onPointerDown(event);
      },
    };
  }

  return (
    <div className="sortable-blocks flex flex-col gap-3.5">
      {items.length > 0 && (
        <ul data-sort-list className="flex flex-col gap-3.5">
          {items.map((item) => {
            const { id } = item;
            const isOpen = id === openId;
            const name = title(item);
            const src = photo?.(item);
            return (
              <li key={id} {...sort.rowProps(id)} className="rounded-10 border border-line bg-white">
                <div className="flex min-h-[52px] items-center gap-3 px-3 max-lg:gap-2 max-lg:py-3">
                  <DragHandle name={name} {...handleProps(id)} className="max-lg:mr-0.5" />
                  {src && (
                    <ProductPhoto
                      photo={src}
                      width={48}
                      size={32}
                      className={isOpen ? 'max-lg:hidden' : 'max-lg:!w-11'}
                    />
                  )}
                  <h3 className="min-w-0 grow text-13 font-semibold leading-[16px] [overflow-wrap:anywhere] max-lg:text-14 max-lg:leading-[17px]">
                    {name}
                  </h3>
                  <IconButton
                    icon="trash"
                    tone="danger"
                    label={`Видалити: ${name}`}
                    onClick={() => onChange(items.filter((other) => other !== item))}
                    className="max-lg:!size-10"
                  />
                  <IconButton
                    icon={isOpen ? 'chevronUp' : 'chevronDown'}
                    label={`${isOpen ? 'Згорнути' : 'Розгорнути'}: ${name}`}
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? undefined : id)}
                    className="max-lg:!size-10"
                  />
                </div>
                {isOpen && (
                  <div className="flex flex-col gap-3.5 px-3.5 pb-3.5 pt-0.5 max-lg:px-3 max-lg:pb-3 max-lg:pt-0">
                    {children(item)}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => {
          const added = create();
          onChange([...items, added]);
          setOpenId(added.id);
        }}
        className="self-start max-lg:self-stretch"
      >
        {addLabel}
      </Button>
    </div>
  );
}
