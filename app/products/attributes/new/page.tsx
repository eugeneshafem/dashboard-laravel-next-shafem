import type { Metadata } from 'next';
import { AttributeEditor } from '@/components/sections/attributes/AttributeEditor';
import { getAttributeCopy } from '@/lib/api/catalog';
import { EMPTY_ATTRIBUTE } from '@/lib/catalogRecord';

export const metadata: Metadata = { title: 'Нова характеристика' };

type Props = { searchParams: Promise<{ copy?: string | string[] }> };

/** An empty form, or a copy: /products/attributes/new?copy=… */
export default async function NewAttributePage({ searchParams }: Props) {
  const { copy } = await searchParams;
  const copied = typeof copy === 'string' ? await getAttributeCopy(copy) : undefined;
  return <AttributeEditor key={copied?.id ?? 'new'} initialForm={copied ?? EMPTY_ATTRIBUTE} isCopy={Boolean(copied)} />;
}
