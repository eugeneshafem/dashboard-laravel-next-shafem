import { Suspense } from 'react';
import { OptionsTable } from '@/components/sections/options/OptionsTable';
import { ListFallback } from '@/components/sections/catalog/ListFallback';
import { getOptions } from '@/lib/api/catalog';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/options');

export default async function OptionsPage() {
  return (
    <Suspense fallback={<ListFallback href="/products/options" title="Опції" />}>
      <OptionsTable initialItems={await getOptions()} />
    </Suspense>
  );
}
