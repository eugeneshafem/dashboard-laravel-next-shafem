import { ProductPicker } from '@/components/sections/products/ProductPicker';
import { Card } from '@/components/ui/Card';
import type { BlockProps, PageForm } from '@/types/pages';
import type { ProductShort } from '@/types/product-form';
import { BlockTitle } from './BlockTitle';
import { ButtonsField } from './ButtonsField';

type ProductsCardProps = BlockProps<PageForm['products']> & { products: ProductShort[]; className?: string };

export function ProductsCard({ value, onChange, language, products, className }: ProductsCardProps) {
  return (
    <Card isTight title="Товари" className={className}>
      <BlockTitle value={value.title} onChange={(title) => onChange({ ...value, title })} language={language} />
      <ProductPicker
        title="Товари"
        products={products}
        chosenIds={value.ids}
        onChange={(ids) => onChange({ ...value, ids })}
      />
      <ButtonsField value={value.buttons} onChange={(buttons) => onChange({ ...value, buttons })} language={language} />
    </Card>
  );
}
