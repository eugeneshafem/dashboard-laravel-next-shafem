import type { Metadata } from 'next';
import { OptionEditor } from '@/components/sections/options/OptionEditor';
import { getOptionCopy } from '@/lib/api/catalog';
import { EMPTY_OPTION } from '@/lib/catalogRecord';

export const metadata: Metadata = { title: 'Нова опція' };

type Props = { searchParams: Promise<{ copy?: string | string[] }> };

/** An empty form, or a copy: /products/options/new?copy=… */
export default async function NewOptionPage({ searchParams }: Props) {
  const { copy } = await searchParams;
  const copied = typeof copy === 'string' ? await getOptionCopy(copy) : undefined;
  return <OptionEditor key={copied?.id ?? 'new'} initialForm={copied ?? EMPTY_OPTION} isCopy={Boolean(copied)} />;
}
