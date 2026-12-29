'use client';

import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { useRecordForm } from '@/hooks/useRecordForm';
import { currencyOptions } from '@/lib/currencies';
import { groupRemoveText } from '@/lib/customerOptions';
import type { GroupRecord } from '@/types/customers';
import type { CurrencyCode } from '@/types/currency';

type GroupEditorProps = {
  /** Without an id it is a new group. */
  group: GroupRecord;
  /** Currencies of the shop. */
  currencies: CurrencyCode[];
};

export function GroupEditor({ group, currencies }: GroupEditorProps) {
  const state = useRecordForm(group);
  const { form, change, nameError } = state;

  return (
    <RecordPage
      hasMobileTitle={!group.id}
      list="/customers/groups"
      id={group.id || undefined}
      words={{ create: 'Нова група', saved: 'Групу збережено', removed: 'Групу видалено', remove: 'Видалити групу?' }}
      removeText={groupRemoveText([group])}
      state={state}
      onSave={() => state.save('Вкажіть назву групи', (same) => ({ ...same, name: same.name.trim() }))}
    >
      <Card isTight title="Дані групи">
        <div className="grid gap-3.5 lg:grid-cols-2">
          <TextField
            label="Назва"
            placeholder="Наприклад, Дилери"
            value={form.name}
            error={nameError}
            onChange={(event) => change({ name: event.target.value })}
          />
          <Select
            label="Валюта"
            sheetTitle="Валюта"
            // The saved currency may be deleted from the list of currencies
            options={currencyOptions([...currencies, group.currency])}
            value={form.currency}
            onChange={(currency) => change({ currency })}
          />
        </div>
      </Card>
    </RecordPage>
  );
}
