import type { Metadata } from 'next';
import { StatusEditor } from '@/components/sections/statuses/StatusEditor';
import { NEW_STATUS } from '@/data/statuses';
import { toStatusKind } from '@/lib/api/statuses';

export const metadata: Metadata = { title: 'Новий статус' };

type Props = { searchParams: Promise<{ kind?: string | string[] }> };

export default async function NewStatusPage({ searchParams }: Props) {
  const kind = toStatusKind((await searchParams).kind);
  return <StatusEditor isNew key={kind} initialStatus={{ ...NEW_STATUS, kind }} statuses={[]} />;
}
