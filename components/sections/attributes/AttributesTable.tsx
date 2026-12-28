'use client';

import { RecordsList } from '@/components/sections/catalog/RecordsList';
import type { Attribute } from '@/types/attributes';

export function AttributesTable({ initialItems }: { initialItems: Attribute[] }) {
  return (
    <RecordsList
      href="/products/attributes"
      title="Характеристики"
      text={
        <>
          <span className="max-lg:hidden">Перетягніть характеристику, щоб змінити порядок.</span>
          <span className="lg:hidden">Утримуйте й перетягніть характеристику, щоб змінити порядок.</span>
        </>
      }
      words={{
        add: 'Додати характеристику',
        search: 'Назва характеристики',
        remove: 'Видалити характеристику',
        copied: ['Характеристику скопійовано', 'Характеристики скопійовано'],
        removed: ['Характеристику видалено', 'Характеристики видалено'],
        choose: 'Спочатку виберіть характеристики',
      }}
      initialItems={initialItems}
      columns={[]}
      translationWidth={220}
      rowHeight={54}
      cardRows={() => []}
    />
  );
}
