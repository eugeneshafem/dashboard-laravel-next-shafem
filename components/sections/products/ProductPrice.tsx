import { cn } from '@/lib/cn';
import { saleNote } from '@/lib/catalogOptions';
import { formatPrice } from '@/lib/format';
import type { Price } from '@/types/catalog';

/** «18 900 ₴ 17 010 ₴ до 31.12» or only the price when there is no sale. */
export function ProductPrice({ price: { value, sale }, className }: { price: Price; className?: string }) {
  return (
    <span className={cn('product-price inline-flex items-center gap-2 whitespace-nowrap max-lg:gap-2.5', className)}>
      {sale ? (
        <>
          <s className="text-12.5 font-medium text-ink-secondary max-lg:text-13.5 max-lg:font-normal">
            {formatPrice(value)}
          </s>
          <b className="font-bold text-danger max-lg:text-15">{formatPrice(sale.price)}</b>
          <span className="text-11.5 font-medium text-danger max-lg:text-12">{saleNote(sale)}</span>
        </>
      ) : (
        <b className="font-semibold max-lg:text-15 max-lg:font-bold">{formatPrice(value)}</b>
      )}
    </span>
  );
}
