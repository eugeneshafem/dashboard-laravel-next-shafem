import type { ComponentProps } from 'react';
import { Card } from '@/components/ui/Card';
import { ProductPicker } from './ProductPicker';

type RelatedCardProps = Omit<ComponentProps<typeof ProductPicker>, 'title'> & { className?: string };

const TITLE = 'Супутні товари';

export function RelatedCard({ className, ...picker }: RelatedCardProps) {
  return (
    <Card isTight title={TITLE} className={className}>
      <ProductPicker title={TITLE} {...picker} />
    </Card>
  );
}
