import type { Metadata } from 'next';
import { PageHead } from '@/components/ui/PageHead';
import { pageCrumbs } from '@/lib/menu';

export const metadata: Metadata = { title: 'Нова характеристика' };

// STUB: the form comes with its section.
export default function NewPage() {
  return <PageHead crumbs={pageCrumbs('/products/attributes', 'Нова характеристика')} title="Нова характеристика" />;
}
