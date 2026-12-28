'use client';

import { RecordsList } from '@/components/sections/catalog/RecordsList';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { SETTINGS } from '@/config/settings';
import type { BrandRow } from '@/types/brand';

const shopLink = ({ slug }: BrandRow) => {
  const href = `${SETTINGS.shopUrl}/ua/brand/${slug}/`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block truncate text-12.5 text-accent-text underline decoration-transparent underline-offset-2 transition-colors hover:decoration-current max-lg:text-13"
    >
      {href}
    </a>
  );
};

export function BrandsTable({ initialItems }: { initialItems: BrandRow[] }) {
  return (
    <RecordsList
      hasDrafts
      href="/products/brands"
      title="Бренди"
      words={{
        add: 'Додати бренд',
        search: 'Назва бренду',
        remove: 'Видалити бренд',
        copied: ['Бренд скопійовано', 'Бренди скопійовано'],
        removed: ['Бренд видалено', 'Бренди видалено'],
        choose: 'Спочатку виберіть бренди',
      }}
      initialItems={initialItems}
      logo={{ title: 'Логотип', cell: ({ logo, name }) => <BrandLogo logo={logo ?? {}} name={name.uk} /> }}
      columns={[
        { key: 'page', title: 'Сторінка', width: 316, cell: shopLink },
        { key: 'products', title: 'Товарів', width: 120, cell: ({ products }) => products },
      ]}
      translationWidth={130}
      rowHeight={62}
      cardRows={(brand) => [
        { label: 'Сторінка', value: shopLink(brand), isStacked: true },
        { label: 'Товарів', value: brand.products },
      ]}
      patchCopy={({ slug }, number) => ({ slug: `${slug}-${number}`, products: 0 })}
    />
  );
}
