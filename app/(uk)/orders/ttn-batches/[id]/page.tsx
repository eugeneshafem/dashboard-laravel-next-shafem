import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BatchView } from '@/components/sections/batches/BatchView';
import { getBatch } from '@/lib/api/batches';
import { getOrders } from '@/lib/api/orders';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Пакет ТТН №${(await params).id}` };
}

export default async function BatchPage({ params }: Props) {
  const { id } = await params;
  const [batch, orders] = await Promise.all([getBatch(id), getOrders()]);
  if (!batch) notFound();
  return <BatchView key={id} initialBatch={batch} linkedIds={orders.map((order) => order.id)} />;
}
