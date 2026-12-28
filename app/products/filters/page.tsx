import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/filters');

export default function ProductsFiltersPage() {
  return <SectionStub href="/products/filters" />;
}
