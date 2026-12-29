import { Suspense } from 'react';
import { AttributesTable } from '@/components/sections/attributes/AttributesTable';
import { ListFallback } from '@/components/sections/catalog/ListFallback';
import { getAttributes } from '@/lib/api/catalog';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/attributes');

export default async function AttributesPage() {
  return (
    <Suspense fallback={<ListFallback href="/products/attributes" title="Характеристики" />}>
      <AttributesTable initialItems={await getAttributes()} />
    </Suspense>
  );
}
