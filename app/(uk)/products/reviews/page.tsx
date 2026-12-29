import { Suspense } from 'react';
import { ListFallback } from '@/components/sections/catalog/ListFallback';
import { ReviewsTable } from '@/components/sections/reviews/ReviewsTable';
import { getReviews } from '@/lib/api/reviews';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/products/reviews');

export default async function ReviewsPage() {
  const reviews = await getReviews();
  return (
    <Suspense fallback={<ListFallback href="/products/reviews" title="Відгуки" />}>
      <ReviewsTable initialReviews={reviews} />
    </Suspense>
  );
}
