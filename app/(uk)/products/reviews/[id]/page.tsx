import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ReviewEditor } from '@/components/sections/reviews/ReviewEditor';
import { getReview, getReviewProducts } from '@/lib/api/reviews';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getReview((await params).id))?.name ?? 'Відгук' };
}

export default async function ReviewPage({ params }: Props) {
  const { id } = await params;
  const [form, products] = await Promise.all([getReview(id), getReviewProducts()]);
  if (!form) notFound();
  return (
    <ReviewEditor
      key={id}
      id={id}
      initialForm={form}
      products={products.filter((product) => product.id === form.productId)}
    />
  );
}
