// STUB: reads the files from data/. BACKEND: replace the bodies with requests to the Laravel API.
import { CATALOG } from '@/data/catalog';
import { REVIEWS } from '@/data/reviews';
import { copyNames } from '@/lib/productForm';
import type { Review, ReviewProduct, ReviewRow } from '@/types/reviews';

/** Products a review can belong to. */
export async function getReviewProducts(): Promise<ReviewProduct[]> {
  return CATALOG.map(({ id, name, photo }) => ({ id, name: name.uk, photo }));
}

export async function getReviews(): Promise<ReviewRow[]> {
  const products = await getReviewProducts();
  return REVIEWS.map((review) => ({
    ...review,
    product: products.find(({ id }) => id === review.productId) ?? { id: review.productId, name: '—' },
  }));
}

export async function getReview(id: string): Promise<Review | undefined> {
  return REVIEWS.find((review) => review.id === id);
}

export async function getReviewCopy(id: string): Promise<Review | undefined> {
  const review = await getReview(id);
  if (!review) return undefined;
  const { name, code } = copyNames(
    review.name,
    review.id,
    REVIEWS.map((item) => item.id),
  );
  return { ...review, id: code, name, state: 'moderation' };
}
