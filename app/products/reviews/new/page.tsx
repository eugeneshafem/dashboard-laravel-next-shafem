import type { Metadata } from 'next';
import { ReviewEditor } from '@/components/sections/reviews/ReviewEditor';
import { getReviewCopy, getReviewProducts } from '@/lib/api/reviews';
import { emptyReview } from '@/lib/reviewOptions';

export const metadata: Metadata = { title: 'Новий відгук' };

type Props = { searchParams: Promise<{ copy?: string | string[] }> };

/** An empty form, or a copy: /products/reviews/new?copy=… */
export default async function NewReviewPage({ searchParams }: Props) {
  const { copy } = await searchParams;
  const [copied, products] = await Promise.all([
    typeof copy === 'string' ? getReviewCopy(copy) : undefined,
    getReviewProducts(),
  ]);
  return (
    <ReviewEditor
      key={copied?.id ?? 'new'}
      initialForm={copied ?? emptyReview()}
      products={products}
      isCopy={Boolean(copied)}
    />
  );
}
