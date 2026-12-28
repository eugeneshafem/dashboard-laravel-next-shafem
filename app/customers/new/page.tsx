import type { Metadata } from 'next';
import { CustomerEditor } from '@/components/sections/customers/CustomerEditor';
import { getDeliveryOptions } from '@/lib/api/orders';
import { emptyCustomer } from '@/lib/customerOptions';

export const metadata: Metadata = { title: 'Новий покупець' };

export default async function NewCustomerPage() {
  return <CustomerEditor customer={emptyCustomer()} delivery={await getDeliveryOptions()} />;
}
