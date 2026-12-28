import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CustomerEditor } from '@/components/sections/customers/CustomerEditor';
import { CustomerOrders } from '@/components/sections/customers/CustomerOrders';
import { getCustomer, getCustomerOrders } from '@/lib/api/customers';
import { getDeliveryOptions } from '@/lib/api/orders';
import { getStatuses } from '@/lib/api/statuses';
import { customerTitle } from '@/lib/customerOptions';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const customer = await getCustomer((await params).id);
  return { title: customer ? customerTitle(customer) : 'Покупець' };
}

export default async function CustomerPage({ params }: Props) {
  const { id } = await params;
  const [customer, orders, statuses, delivery] = await Promise.all([
    getCustomer(id),
    getCustomerOrders(id),
    getStatuses('order'),
    getDeliveryOptions(),
  ]);
  if (!customer) notFound();
  return (
    <CustomerEditor
      key={id}
      customer={customer}
      lastOrder={orders[0]?.date}
      delivery={delivery}
      orders={
        orders.length > 0 && <CustomerOrders orders={orders} statuses={statuses} className="order-4 xl:order-none" />
      }
    />
  );
}
