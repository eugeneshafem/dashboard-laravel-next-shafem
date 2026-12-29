'use client';

import { useId, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { FieldFrame } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { PANEL } from '@/components/ui/OptionList';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { SearchBox } from '@/components/ui/SearchBox';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import type { ReviewProduct } from '@/types/reviews';

type ReviewProductCardProps = {
  products: ReviewProduct[];
  productId: string;
  /** Only a new review can get another product. */
  onChange?: (id: string) => void;
  error?: string;
  className?: string;
};

const MAX_FOUND = 20;

export function ReviewProductCard({ products, productId, onChange, error, className }: ReviewProductCardProps) {
  const errorId = useId();
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const product = products.find(({ id }) => id === productId);
  const words = search.trim().toLowerCase();
  const found = products.filter(({ id, name }) => `${name} ${id}`.toLowerCase().includes(words)).slice(0, MAX_FOUND);

  return (
    <Card isTight title="Товар" className={className}>
      {product ? (
        <div className="flex items-center gap-3">
          <ProductPhoto photo={product.photo} size={56} className="!rounded-8" />
          <div className="min-w-0 grow">
            <p className="font-medium leading-[16px] max-lg:text-14 max-lg:leading-[17px]">{product.name}</p>
            <p className="pt-0.5 text-12 leading-[15px] text-ink-secondary max-lg:text-13 max-lg:leading-[16px]">
              Код: {product.id}
            </p>
          </div>
          {onChange && <IconButton icon="close" size="sm" label="Вибрати інший товар" onClick={() => onChange('')} />}
        </div>
      ) : (
        <div
          className="relative"
          onFocus={() => setIsOpen(true)}
          onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setIsOpen(false)}
          onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}
        >
          <FieldFrame error={error} errorId={errorId}>
            <SearchBox
              value={search}
              onChange={(text) => {
                setSearch(text);
                if (text) setIsOpen(true);
              }}
              placeholder="Знайти товар"
              isInvalid={Boolean(error)}
              errorId={errorId}
            />
          </FieldFrame>
          {isOpen && (
            <ul
              className={cn(
                PANEL,
                'slim-scroll absolute inset-x-0 top-[calc(100%+6px)] z-20 max-h-[300px] overflow-y-auto p-1.5',
              )}
            >
              {found.map(({ id, name, photo }) => (
                <li key={id}>
                  <button
                    type="button"
                    // Safari does not focus a pressed button, so the list would close before the click
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onChange?.(id);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className="fill flex w-full items-center gap-2.5 rounded-6 p-1.5 text-left text-13 font-medium -outline-offset-2 [--fill:theme(colors.surface.hover)] max-lg:text-14"
                  >
                    <ProductPhoto photo={photo} size={40} />
                    <span className="min-w-0 grow">{name}</span>
                  </button>
                </li>
              ))}
              {!found.length && <li className="px-2.5 py-2 text-13 text-ink-secondary">{TEXT.emptyTitle}</li>}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}
