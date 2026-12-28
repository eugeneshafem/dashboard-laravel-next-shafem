import type { Metadata } from 'next';
import { ProductEditor } from '@/components/sections/products/ProductEditor';
import { getProductCopy, getProductSources } from '@/lib/api/catalog';
import { emptyProductForm } from '@/lib/productForm';

export const metadata: Metadata = { title: 'Новий товар' };

type Props = { searchParams: Promise<{ copy?: string | string[] }> };

/** New product, or a copy: /products/new?copy=AQ-1042 */
export default async function NewProductPage({ searchParams }: Props) {
  const { copy } = await searchParams;
  const copied = typeof copy === 'string' ? await getProductCopy(copy) : undefined;
  return (
    <ProductEditor
      key={copied?.code ?? 'new'}
      initialForm={copied ?? emptyProductForm()}
      sources={await getProductSources()}
      isCopy={Boolean(copied)}
    />
  );
}
