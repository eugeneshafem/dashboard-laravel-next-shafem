import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StatusEditor } from '@/components/sections/statuses/StatusEditor';
import { getStatus, getStatuses } from '@/lib/api/statuses';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const status = await getStatus((await params).id);
  return { title: status && `Статус «${status.name.uk}»` };
}

export default async function StatusPage({ params }: Props) {
  const status = await getStatus((await params).id);
  if (!status) notFound();
  return <StatusEditor key={status.id} initialStatus={status} statuses={await getStatuses(status.kind)} />;
}
