import { Suspense } from 'react';
import { OrdersTable } from '@/components/sections/orders/OrdersTable';
import { Button } from '@/components/ui/Button';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getOrders } from '@/lib/api/orders';
import { getStatuses } from '@/lib/api/statuses';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/orders');

export default async function OrdersPage() {
  const [orders, statuses] = await Promise.all([getOrders(), getStatuses('order')]);
  return (
    <>
      <PageHead
        crumbs={pageCrumbs('/orders')}
        title="Замовлення"
        className="lg:mb-1.5"
        text="Усі замовлення магазину: оплата, доставка та статуси ТТН."
        actions={
          <Button href="/orders/new" icon="plus">
            Нове замовлення
          </Button>
        }
      />
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <OrdersTable initialOrders={orders} statuses={statuses} />
      </Suspense>
    </>
  );
}
