import type { Metadata } from 'next';
import { PageHead } from '@/components/ui/PageHead';
import { pageCrumbs } from '@/lib/menu';

export const metadata: Metadata = { title: 'Нове замовлення' };

// STUB: the page is not in the design yet, only the button that leads here.
export default function NewOrderPage() {
  return <PageHead crumbs={pageCrumbs('/orders', 'Нове замовлення')} title="Нове замовлення" />;
}
