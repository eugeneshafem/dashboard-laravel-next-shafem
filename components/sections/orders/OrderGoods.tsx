import { Button } from '@/components/ui/Button';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { formatPrice } from '@/lib/format';
import { itemsCount } from '@/lib/orderOptions';
import type { Order } from '@/types/orders';

const HEAD = 'px-3.5 text-11.5 font-semibold text-ink-medium';
const CELL = 'px-3.5 py-1.5';

/** Opened row of the orders table: products and the summary. */
export function OrderGoods({ order }: { order: Order }) {
  const { delivery } = order;
  const address = `${delivery.method}, ${delivery.city}, ${delivery.address}`;
  return (
    <div className="order-goods flex items-start gap-6 py-3.5 pb-4 pl-[46px] pr-[18px]">
      <div className="min-w-0 grow overflow-hidden rounded-8 border border-line bg-white">
        <table className="w-full table-fixed border-separate border-spacing-0 text-left">
          <caption className="sr-only">Товари замовлення №{order.id}</caption>
          <colgroup>
            <col />
            <col className="w-[14.7%]" />
            <col className="w-[10.6%]" />
            <col className="w-[13.7%]" />
            <col className="w-[13.5%]" />
          </colgroup>
          <thead>
            <tr className="h-[35px]">
              <th className={HEAD}>Товар</th>
              <th className={HEAD}>Код</th>
              <th className={`${HEAD} text-right`}>К-сть</th>
              <th className={`${HEAD} text-right`}>Ціна</th>
              <th className={`${HEAD} text-right`}>Сума</th>
            </tr>
          </thead>
          <tbody className="[&_td]:border-t [&_td]:border-line">
            {order.items.map((item) => (
              <tr key={item.id} className="h-[59px]">
                <td className={CELL}>
                  <div className="flex items-center gap-3">
                    <ProductPhoto photo={item.photo} size={46} />
                    <span className="min-w-0 font-medium leading-[17px]">{item.name}</span>
                  </div>
                </td>
                <td className={`${CELL} text-ink-secondary`}>{item.code}</td>
                <td className={`${CELL} text-right`}>{item.count}</td>
                <td className={`${CELL} whitespace-nowrap text-right`}>{formatPrice(item.price)}</td>
                <td className={`${CELL} whitespace-nowrap text-right font-semibold`}>
                  {formatPrice(item.price * item.count)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex w-[240px] shrink-0 flex-col gap-3 pt-1.5 xl:w-[300px]">
        <p className="flex justify-between leading-[18px]">
          <span className="text-ink-secondary">Товарів</span>
          <span>{itemsCount(order)} шт.</span>
        </p>
        <p className="flex flex-col gap-[3px] leading-[18px]">
          <span className="text-ink-secondary">Доставка</span>
          <span className="font-medium">{address}</span>
        </p>
        <p className="flex justify-between border-t border-line-check pt-2.5 text-14 font-bold leading-[18px]">
          <span>Разом</span>
          <span>{formatPrice(order.total)}</span>
        </p>
        <Button variant="secondary" href={`/orders/${order.id}`}>
          Відкрити замовлення
        </Button>
      </div>
    </div>
  );
}
