import type { Metadata } from 'next';
import { PageHead } from '@/components/ui/PageHead';
import { pageCrumbs } from '@/lib/menu';

export const metadata: Metadata = { title: 'Нова опція' };

// STUB: the form comes with its section.
export default function NewPage() {
  return <PageHead crumbs={pageCrumbs('/products/options', 'Нова опція')} title="Нова опція" />;
}
