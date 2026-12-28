'use client';

import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DragHandle } from '@/components/ui/DragHandle';
import { FIELD_BOX, FIELD_TEXT } from '@/components/ui/Field';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { TEXT } from '@/config/texts';
import { useDragSort } from '@/hooks/useDragSort';
import { cn } from '@/lib/cn';
import type { ProductShort } from '@/types/product-form';

type RelatedCardProps = {
  products: ProductShort[];
  chosenIds: string[];
  onChange: (ids: string[]) => void;
  className?: string;
};

const BOX = 'slim-scroll h-[260px] overflow-y-auto rounded-8 border border-line-field';
const ROW = 'flex h-[46px] items-center gap-2.5 border-b border-line pl-2.5 pr-3';

/** Related products: all of them on the left, the chosen ones on the right. */
export function RelatedCard({ products, chosenIds, onChange, className }: RelatedCardProps) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const sort = useDragSort((id, overId) => {
    const next = chosenIds.filter((item) => item !== id);
    next.splice(chosenIds.indexOf(overId), 0, id);
    onChange(next);
  });
  const words = search.trim().toLowerCase();
  const found = products.filter(({ name }) => name.toLowerCase().includes(words));
  const chosen = chosenIds.flatMap((id) => products.find((product) => product.id === id) ?? []);
  const add = (id: string) => onChange([...chosenIds, id]);
  const remove = (id: string) => onChange(chosenIds.filter((item) => item !== id));
  const caption = `Вибрані (${chosen.length})`;

  const searchField = (extra: string): ReactNode => (
    <label className={cn(FIELD_BOX, 'shrink-0', extra)}>
      <Icon name="search" size={16} className="text-ink-secondary" />
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Знайти товар"
        aria-label="Знайти товар"
        className={cn(FIELD_TEXT, 'appearance-none')}
      />
    </label>
  );
  const nothing = !found.length && <li className="px-3 py-4 text-13 text-ink-secondary">{TEXT.emptyTitle}</li>;

  return (
    <Card isTight title="Супутні товари" className={className}>
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-2 max-lg:hidden">
        <div className="mb-1.5">{searchField('!h-9')}</div>
        <p className="col-start-1 text-12 font-medium leading-[15px] text-ink-medium">Усі товари</p>
        <p className="text-12 font-medium leading-[15px] text-ink-medium">{caption}</p>
        <ul className={cn(BOX, 'overscroll-contain')}>
          {found.map(({ id, name, photo }) => {
            const isChosen = chosenIds.includes(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  disabled={isChosen}
                  aria-label={isChosen ? undefined : `Додати: ${name}`}
                  onClick={() => add(id)}
                  className={cn(
                    ROW,
                    'fill w-full text-left text-12.5 font-medium -outline-offset-2 [--fill:theme(colors.surface.hover)]',
                    isChosen && 'bg-row-expanded text-ink-secondary',
                  )}
                >
                  <ProductPhoto photo={photo} size={32} className="!rounded-5" />
                  <span className="min-w-0 grow truncate">{name}</span>
                  <Icon name={isChosen ? 'check' : 'plus'} size={16} stroke={1.35} className="text-accent" />
                </button>
              </li>
            );
          })}
          {nothing}
        </ul>
        <ul data-sort-list className={BOX}>
          {chosen.map(({ id, name, photo }) => (
            <li key={id} {...sort.rowProps(id)} className={ROW}>
              <DragHandle name={name} {...sort.handleProps(id)} />
              <ProductPhoto photo={photo} size={32} className="!rounded-5" />
              <span className="min-w-0 grow truncate text-12.5 font-medium">{name}</span>
              <button
                type="button"
                aria-label={`Прибрати: ${name}`}
                onClick={() => remove(id)}
                className="flex size-8 shrink-0 items-center justify-center rounded-6 text-danger transition-colors hover:bg-surface-hover"
              >
                <Icon name="minus" size={16} stroke={1.35} />
              </button>
            </li>
          ))}
          {!chosen.length && (
            <li className="flex h-full items-center justify-center px-4 text-center text-12.5 text-ink-secondary">
              Натисніть на товар ліворуч, щоб додати
            </li>
          )}
        </ul>
      </div>

      <div className="flex flex-col gap-3.5 lg:hidden">
        {chosen.length ? (
          <div>
            <p className="mb-2 text-13 font-medium leading-[16px] text-ink-medium">{caption}</p>
            <ul data-sort-list>
              {chosen.map(({ id, name, photo }) => (
                <li
                  key={id}
                  {...sort.rowProps(id)}
                  className="flex min-h-[57px] items-center gap-2.5 border-b border-line py-2"
                >
                  <DragHandle name={name} {...sort.handleProps(id)} />
                  <ProductPhoto photo={photo} size={40} />
                  <span className="min-w-0 grow text-14 font-medium leading-[17px]">{name}</span>
                  <SquareButton icon="minus" label={`Прибрати: ${name}`} onClick={() => remove(id)} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-14 leading-[17px] text-ink-secondary">Ще нічого не вибрано.</p>
        )}
        <Button variant="secondary" icon="plus" onClick={() => setIsOpen(true)}>
          Додати товар
        </Button>
      </div>
      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Супутні товари"
        actions={<Button onClick={() => setIsOpen(false)}>{`Готово (${chosen.length})`}</Button>}
      >
        {searchField('')}
        <ul>
          {found.map(({ id, name, photo }) => (
            <li key={id} className="flex min-h-[57px] items-center gap-2.5 border-b border-line py-2">
              <ProductPhoto photo={photo} size={40} />
              <span className="min-w-0 grow text-14 font-medium leading-[17px]">{name}</span>
              {chosenIds.includes(id) ? (
                <button
                  type="button"
                  aria-label={`Прибрати: ${name}`}
                  onClick={() => remove(id)}
                  className="flex size-11 shrink-0 items-center justify-center text-accent"
                >
                  <Icon name="check" size={18} />
                </button>
              ) : (
                <SquareButton icon="plus" label={`Додати: ${name}`} onClick={() => add(id)} />
              )}
            </li>
          ))}
          {nothing}
        </ul>
      </BottomSheet>
    </Card>
  );
}

function SquareButton({ icon, label, onClick }: { icon: 'plus' | 'minus'; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'relative flex size-10 shrink-0 items-center justify-center rounded-8 border border-line-field bg-white before:absolute before:-inset-0.5',
        icon === 'plus' ? 'text-accent' : 'text-danger',
      )}
    >
      <Icon name={icon} size={18} stroke={1.35} />
    </button>
  );
}
