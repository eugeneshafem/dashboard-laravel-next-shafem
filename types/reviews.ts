import type { IsoDate } from '@/lib/dates';

export type ReviewState = 'moderation' | 'approved' | 'rejected';

/** Review of a product written by a customer. */
export type Review = {
  id: string;
  /** Name of the customer. */
  name: string;
  email: string;
  productId: string;
  /** From 1 to 5; 0 while nothing is chosen. */
  rating: number;
  text: string;
  photos: string[];
  /** Answer of the shop, shown under the review. */
  answer: string;
  date: IsoDate;
  state: ReviewState;
};

export type ReviewProduct = { id: string; name: string; photo?: string };
export type ReviewRow = Review & { product: ReviewProduct };
