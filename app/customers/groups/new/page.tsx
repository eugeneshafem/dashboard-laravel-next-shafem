import type { Metadata } from 'next';
import { GroupEditor } from '@/components/sections/customers/GroupEditor';
import { getShopCurrencies } from '@/lib/api/settings';
import { emptyGroup } from '@/lib/customerOptions';

export const metadata: Metadata = { title: 'Нова група' };

export default async function NewCustomerGroupPage() {
  return <GroupEditor group={emptyGroup()} currencies={await getShopCurrencies()} />;
}
