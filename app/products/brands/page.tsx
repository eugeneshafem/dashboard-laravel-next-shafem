import { Suspense } from 'react';
import { BrandsTable } from '@/components/sections/brands/BrandsTable';
import { ListFallback } from '@/components/sections/catalog/ListFallback';
import { getBrands } from '@/lib/api/catalog';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/brands');

export default async function BrandsPage() {
  return (
    <Suspense fallback={<ListFallback href="/products/brands" title="Бренди" />}>
      <BrandsTable initialItems={await getBrands()} />
    </Suspense>
  );
}
