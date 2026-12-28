'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { FIELD_BOX, FIELD_TEXT } from '@/components/ui/Field';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types/orders';

type AddProductWindowProps = {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  /** Products that are already in the order. */
  usedIds: string[];
  onDone: (products: Product[]) => void;
};

/** Search of products for the order. Nothing changes in the order until «Готово». */
export function AddProductWindow({ isOpen, onClose, products, usedIds, onDone }: AddProductWindowProps) {
  const [search, setSearch] = useState('');
  const [added, setAdded] = useState<Product[]>([]);
  const words = search.trim().toLowerCase();
  const found = products.filter(({ name, code }) => `${name} ${code}`.toLowerCase().includes(words));

  function close() {
    setSearch('');
    setAdded([]);
    onClose();
  }

  return (
    <BottomSheet
      isWindow
      isOpen={isOpen}
      onClose={close}
      title="Додати товар"
      actions={
        <>
          <Button variant="secondary" onClick={close}>
            {TEXT.cancel}
          </Button>
          <Button
            onClick={() => {
              onDone(added);
              close();
            }}
          >
            Готово
          </Button>
        </>
      }
    >
      <label className={cn(FIELD_BOX, 'shrink-0 lg:!h-[38px]')}>
        <Icon name="search" size={16} className="text-ink-secondary" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Назва або код товару"
          aria-label="Назва або код товару"
          className={cn(FIELD_TEXT, 'appearance-none')}
        />
      </label>
      <ul className="add-product__list -mx-5 -mb-4 lg:mt-0.5">
        {found.map((product) => {
          const isAdded = usedIds.includes(product.id) || added.includes(product);
          return (
            <li
              key={product.id}
              className={cn(
                'flex min-h-[68px] items-center gap-3 px-5 py-2 lg:border-t lg:border-line max-lg:min-h-20',
                'max-lg:relative max-lg:before:absolute max-lg:before:inset-x-5 max-lg:before:top-0 max-lg:before:h-px max-lg:before:bg-line',
                isAdded && 'lg:bg-row-selected',
              )}
            >
              <ProductPhoto photo={product.photo} />
              <div className="flex min-w-0 grow flex-col lg:flex-row lg:items-center lg:gap-[18px]">
                <div className="min-w-0 grow">
                  <p className="font-medium leading-[18px] max-lg:text-14 max-lg:leading-[17px]">{product.name}</p>
                  <p className="text-11.5 leading-[17px] text-ink-secondary max-lg:text-12 max-lg:leading-[19px]">
                    Код: {product.code}
                  </p>
                </div>
                <p className="whitespace-nowrap font-semibold max-lg:text-14 max-lg:leading-[19px]">
                  {formatPrice(product.price)}
                </p>
              </div>
              {isAdded ? (
                <span className="shrink-0 font-medium text-ink-secondary lg:px-4 max-lg:text-14 max-lg:text-accent-text">
                  Додано
                </span>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    icon="plus"
                    onClick={() => setAdded([...added, product])}
                    className="ml-1.5 max-lg:hidden"
                  >
                    Додати
                  </Button>
                  <button
                    type="button"
                    aria-label={`Додати: ${product.name}`}
                    onClick={() => setAdded([...added, product])}
                    className="flex size-11 shrink-0 items-center justify-center rounded-8 border border-line-field bg-white lg:hidden"
                  >
                    <Icon name="plus" size={18} stroke={1.35} />
                  </button>
                </>
              )}
            </li>
          );
        })}
        {!found.length && (
          <li className="border-t border-line px-5 py-7 text-center text-ink-secondary">{TEXT.emptyTitle}</li>
        )}
      </ul>
    </BottomSheet>
  );
}
