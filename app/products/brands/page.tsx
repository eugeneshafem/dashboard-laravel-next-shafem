import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/brands');

export default function ProductsBrandsPage() {
  return <SectionStub href="/products/brands" />;
}
