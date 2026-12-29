import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OrderEditor } from '@/components/sections/order/OrderEditor';
import { getDeliveryOptions, getOrder, getProducts } from '@/lib/api/orders';
import { getCurrentUser } from '@/lib/api/session';
import { getStatuses } from '@/lib/api/statuses';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Замовлення №${(await params).id}` };
}

export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  const [order, statuses, paymentStatuses, products, delivery, user] = await Promise.all([
    getOrder(id),
    getStatuses('order'),
    getStatuses('payment'),
    getProducts(),
    getDeliveryOptions(),
    getCurrentUser(),
  ]);
  if (!order) notFound();
  return (
    <OrderEditor
      key={order.id}
      initialOrder={order}
      statuses={statuses}
      paymentStatuses={paymentStatuses}
      products={products}
      delivery={delivery}
      userName={user.name}
    />
  );
}
