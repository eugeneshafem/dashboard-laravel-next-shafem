import type { Metadata } from 'next';
import { PageHead } from '@/components/ui/PageHead';
import { pageCrumbs } from '@/lib/menu';

export const metadata: Metadata = { title: 'Новий товар' };

// STUB: the form comes next.
export default function NewProductPage() {
  return <PageHead crumbs={pageCrumbs('/products', 'Новий товар')} title="Новий товар" />;
}
