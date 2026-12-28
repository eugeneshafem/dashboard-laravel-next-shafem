import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products');

export default function ProductsPage() {
  return <SectionStub href="/products" />;
}
