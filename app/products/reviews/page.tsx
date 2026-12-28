import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/reviews');

export default function ProductsReviewsPage() {
  return <SectionStub href="/products/reviews" />;
}
