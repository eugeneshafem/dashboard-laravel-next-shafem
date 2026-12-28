'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DragHandle } from '@/components/ui/DragHandle';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { TEXT } from '@/config/texts';
import { useDragSort } from '@/hooks/useDragSort';
import { moveTo, patchItem } from '@/lib/list';
import type { AttributeValue } from '@/types/attributes';
import type { Language } from '@/types/language';

type ValuesCardProps = {
  values: AttributeValue[];
  onChange: (values: AttributeValue[]) => void;
  language: Language;
  className?: string;
};

/** «Значення» of an attribute: order, names, a field for a new one. */
export function ValuesCard({ values, onChange, language, className }: ValuesCardProps) {
  const [fresh, setFresh] = useState('');
  const sort = useDragSort((id, overId) => onChange(moveTo(values, id, overId)));

  function add() {
    if (!fresh.trim()) return;
    // The name is needed in Ukrainian: it is copied there when another language is opened
    onChange([...values, { id: `new-${Date.now()}`, name: { uk: fresh.trim(), [language]: fresh.trim() } }]);
    setFresh('');
  }

  return (
    <Card isTight title="Значення" className={className}>
      <div className="flex flex-col gap-3 max-lg:gap-3.5">
        {values.length > 0 && (
          <ul data-sort-list className="flex flex-col gap-2 max-lg:gap-3.5">
            {values.map(({ id, name }) => (
              <li key={id} {...sort.rowProps(id)} className="flex items-center gap-2.5 max-lg:gap-2">
                <DragHandle name={name.uk} {...sort.handleProps(id)} className="max-lg:mr-0.5" />
                <TextField
                  aria-label={`Значення: ${name.uk}`}
                  placeholder={name.uk}
                  value={name[language] ?? ''}
                  onChange={(event) =>
                    onChange(patchItem(values, id, { name: { ...name, [language]: event.target.value } }))
                  }
                  className="grow"
                />
                <IconButton
                  icon="trash"
                  tone="danger"
                  size="sm"
                  label={`${TEXT.remove}: ${name.uk}`}
                  onClick={() => onChange(values.filter((value) => value.id !== id))}
                  className="lg:!border-0 lg:!bg-transparent max-lg:!size-11"
                />
              </li>
            ))}
          </ul>
        )}
        <form
          className="flex gap-2.5 lg:pl-[26px] max-lg:gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          <TextField
            aria-label="Нове значення"
            placeholder="Нове значення"
            value={fresh}
            onChange={(event) => setFresh(event.target.value)}
            className="grow"
          />
          <Button type="submit" variant="soft" icon="plus">
            Додати
          </Button>
        </form>
      </div>
    </Card>
  );
}
