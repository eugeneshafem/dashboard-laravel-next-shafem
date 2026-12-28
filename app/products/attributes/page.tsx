import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/attributes');

export default function ProductsAttributesPage() {
  return <SectionStub href="/products/attributes" />;
}
