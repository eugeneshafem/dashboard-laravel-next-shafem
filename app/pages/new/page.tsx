import type { Metadata } from 'next';
import { PageEditor } from '@/components/sections/pages/PageEditor';
import { getProductSources } from '@/lib/api/catalog';
import { getPageCopy } from '@/lib/api/pages';
import { emptyPage } from '@/lib/pageForm';

export const metadata: Metadata = { title: 'Нова сторінка' };

type Props = { searchParams: Promise<{ copy?: string | string[] }> };

/** An empty form, or a copy: /pages/new?copy=… */
export default async function NewShopPagePage({ searchParams }: Props) {
  const { copy } = await searchParams;
  const [copied, { products }] = await Promise.all([
    typeof copy === 'string' ? getPageCopy(copy) : undefined,
    getProductSources(),
  ]);
  return (
    <PageEditor
      key={copied?.id ?? 'new'}
      initialForm={copied ?? emptyPage()}
      products={products}
      isCopy={Boolean(copied)}
    />
  );
}
