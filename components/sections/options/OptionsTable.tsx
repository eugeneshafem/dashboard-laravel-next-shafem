'use client';

import { RecordsList } from '@/components/sections/catalog/RecordsList';
import { ValueTag } from '@/components/ui/ValueTag';
import type { ProductOption } from '@/types/attributes';
import { OPTION_VIEWS, viewLabel } from './optionViews';

const tags = ({ view, values }: ProductOption) => (
  <span className="flex flex-wrap gap-2 max-lg:justify-end">
    {values.map(({ id, name, color }) => (
      <ValueTag key={id} color={view === 'colors' ? color : undefined}>
        {name.uk}
      </ValueTag>
    ))}
  </span>
);

export function OptionsTable({ initialItems }: { initialItems: ProductOption[] }) {
  return (
    <RecordsList
      href="/products/options"
      title="Опції"
      text="Варіанти, які покупець вибирає перед покупкою: колір, скло, розмір."
      words={{
        add: 'Додати опцію',
        search: 'Назва опції',
        remove: 'Видалити опцію',
        copied: ['Опцію скопійовано', 'Опції скопійовано'],
        removed: ['Опцію видалено', 'Опції видалено'],
        choose: 'Спочатку виберіть опції',
      }}
      initialItems={initialItems}
      filter={{
        key: 'view',
        title: 'Вигляд',
        options: [{ value: '', label: 'Усі' }, ...OPTION_VIEWS],
        test: (option, view) => option.view === view,
      }}
      columns={[
        { key: 'view', title: 'Вигляд на сайті', width: 210, cell: ({ view }) => viewLabel(view) },
        { key: 'values', title: 'Значення', width: 356, cell: tags },
      ]}
      translationWidth={142}
      rowHeight={58}
      cardRows={(option) => [
        { label: 'Вигляд на сайті', value: viewLabel(option.view) },
        { label: 'Значення', value: tags(option) },
      ]}
    />
  );
}
