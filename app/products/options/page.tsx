import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/options');

export default function ProductsOptionsPage() {
  return <SectionStub href="/products/options" />;
}
