import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GroupEditor } from '@/components/sections/customers/GroupEditor';
import { getCustomerGroup } from '@/lib/api/customers';
import { getShopCurrencies } from '@/lib/api/settings';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getCustomerGroup((await params).id))?.name ?? 'Група покупців' };
}

export default async function CustomerGroupPage({ params }: Props) {
  const { id } = await params;
  const [group, currencies] = await Promise.all([getCustomerGroup(id), getShopCurrencies()]);
  if (!group) notFound();
  return <GroupEditor key={id} group={group} currencies={currencies} />;
}
