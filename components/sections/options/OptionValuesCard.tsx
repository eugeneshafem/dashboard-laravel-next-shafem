'use client';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { DragHandle } from '@/components/ui/DragHandle';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { TEXT } from '@/config/texts';
import { useDragSort } from '@/hooks/useDragSort';
import { cn } from '@/lib/cn';
import { normalizeHex } from '@/lib/color';
import { moveTo, patchItem } from '@/lib/list';
import type { AttributeValue } from '@/types/attributes';
import type { Language } from '@/types/language';

type OptionValuesCardProps = {
  values: AttributeValue[];
  onChange: (values: AttributeValue[]) => void;
  defaultValue?: string;
  onDefault: (id?: string) => void;
  language: Language;
  /** Column «Код кольору»: only for the coloured circles. */
  hasColors: boolean;
  /** Shows wrong colour codes after a try to save. */
  hasErrors: boolean;
  className?: string;
};

/** «Значення» of an option: a table on a computer, cards on a phone. */
export function OptionValuesCard({
  values,
  onChange,
  defaultValue,
  onDefault,
  language,
  hasColors,
  hasErrors,
  className,
}: OptionValuesCardProps) {
  const sort = useDragSort((id, overId) => onChange(moveTo(values, id, overId)));
  const grid = cn(
    'lg:grid lg:items-center lg:gap-x-5 lg:pr-[11px]',
    hasColors
      ? 'lg:grid-cols-[48px_minmax(0,360px)_minmax(0,220px)_minmax(130px,1fr)_34px]'
      : 'lg:grid-cols-[48px_minmax(0,360px)_minmax(130px,1fr)_34px]',
  );
  const patch = (id: string, value: Partial<AttributeValue>) => onChange(patchItem(values, id, value));

  return (
    <Card isTight title="Значення" className={className}>
      {values.length > 0 && (
        <div className="lg:overflow-hidden lg:rounded-9 lg:border lg:border-line lg:bg-surface-table">
          <div aria-hidden className={cn(grid, 'h-[43px] text-13 font-semibold max-lg:hidden')}>
            <span />
            <span>Назва</span>
            {hasColors && <span>Код кольору</span>}
            <span>За замовчуванням</span>
          </div>
          <ul data-sort-list className="flex flex-col max-lg:gap-3.5">
            {values.map(({ id, name, color }) => (
              <li
                key={id}
                {...sort.rowProps(id)}
                className={cn(
                  grid,
                  'border-line lg:min-h-14 lg:border-t lg:py-2 max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-x-2 max-lg:gap-y-2.5 max-lg:rounded-10 max-lg:border max-lg:p-3',
                )}
              >
                <DragHandle
                  name={name.uk || 'нове значення'}
                  {...sort.handleProps(id)}
                  className="lg:ml-[22px] max-lg:mr-0.5"
                />
                <TextField
                  aria-label={`Назва значення: ${name.uk || 'нове'}`}
                  placeholder={name.uk || 'Назва значення'}
                  value={name[language] ?? ''}
                  onChange={(event) => patch(id, { name: { ...name, [language]: event.target.value } })}
                  className="max-lg:flex-1"
                />
                <IconButton
                  icon="trash"
                  tone="danger"
                  label={`${TEXT.remove}: ${name.uk || 'нове значення'}`}
                  onClick={() => {
                    onChange(values.filter((value) => value.id !== id));
                    if (defaultValue === id) onDefault(undefined);
                  }}
                  className="lg:order-last lg:!size-[34px] lg:!border-0 lg:!bg-transparent max-lg:!size-11"
                />
                {hasColors && (
                  <TextField
                    label={<span className="lg:sr-only">Код кольору</span>}
                    placeholder="Наприклад, #C9CCCF"
                    maxLength={7}
                    value={color ?? ''}
                    error={hasErrors && name.uk && !normalizeHex(color ?? '') ? 'Наприклад, #C9CCCF' : undefined}
                    onChange={(event) => patch(id, { color: event.target.value })}
                    className="lg:gap-0 max-lg:w-full"
                  />
                )}
                <Checkbox
                  checked={defaultValue === id}
                  onChange={() => onDefault(defaultValue === id ? undefined : id)}
                  className="w-fit gap-2.5 max-lg:w-full"
                >
                  <span className="text-14 leading-[20px] text-ink lg:sr-only">За замовчуванням</span>
                </Checkbox>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => onChange([...values, { id: `new-${Date.now()}`, name: { uk: '' } }])}
        className="lg:w-fit"
      >
        Додати значення
      </Button>
    </Card>
  );
}
