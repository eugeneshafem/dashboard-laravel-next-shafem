import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/categories');

export default function ProductsCategoriesPage() {
  return <SectionStub href="/products/categories" />;
}
