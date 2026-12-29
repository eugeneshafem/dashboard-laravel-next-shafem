import { Suspense } from 'react';
import { ProductsTable } from '@/components/sections/products/ProductsTable';
import { PageHead } from '@/components/ui/PageHead';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { getCatalog, getCategories } from '@/lib/api/catalog';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

export const metadata = menuMetadata('/products');

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([getCatalog(), getCategories()]);
  return (
    <Suspense
      fallback={
        <>
          <PageHead crumbs={pageCrumbs('/products')} title="Товари" isTight />
          <TableSkeleton rows={10} />
        </>
      }
    >
      <ProductsTable initialProducts={products} categories={categories} />
    </Suspense>
  );
}
