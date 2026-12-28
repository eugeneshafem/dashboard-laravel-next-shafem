import { Suspense } from 'react';
import { ListFallback } from '@/components/sections/catalog/ListFallback';
import { FiltersTable } from '@/components/sections/filters/FiltersTable';
import { getCategories, getFilters, getNewFilters } from '@/lib/api/catalog';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/filters');

export default async function FiltersPage() {
  const [filters, found, categories] = await Promise.all([getFilters(), getNewFilters(), getCategories()]);
  return (
    <Suspense fallback={<ListFallback href="/products/filters" title="Фільтри" />}>
      <FiltersTable initialFilters={filters} found={found} categories={categories} />
    </Suspense>
  );
}
