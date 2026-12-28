import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RequestView } from '@/components/sections/requests/RequestView';
import { getRequest } from '@/lib/api/requests';
import { getCurrentUser } from '@/lib/api/session';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Заявка №${(await params).id}` };
}

export default async function RequestPage({ params }: Props) {
  const [request, user] = await Promise.all([getRequest((await params).id), getCurrentUser()]);
  if (!request) notFound();
  return <RequestView key={request.id} initialRequest={request} userName={user.name} />;
}
