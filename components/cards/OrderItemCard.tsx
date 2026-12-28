import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { formatPrice } from '@/lib/format';
import type { OrderItem } from '@/types/orders';

/** Product of an order on a phone. */
export function OrderItemCard({ item }: { item: OrderItem }) {
  return (
    <div className="order-item-card flex gap-3 border-t border-line pb-[9px] pt-2.5">
      <ProductPhoto photo={item.photo} />
      <div className="flex min-w-0 grow flex-col gap-0.5">
        <p className="text-14 font-medium leading-[17px]">{item.name}</p>
        <p className="text-12 leading-[17px] text-ink-medium">Код: {item.code}</p>
        <div className="flex items-end justify-between gap-3">
          <span className="text-13 leading-[17px] text-ink-medium">{`${item.count} × ${formatPrice(item.price)}`}</span>
          <span className="text-14 font-semibold leading-[17px]">{formatPrice(item.price * item.count)}</span>
        </div>
      </div>
    </div>
  );
}
