'use client';

import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { DragHandle } from '@/components/ui/DragHandle';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { useDragSort } from '@/hooks/useDragSort';
import { moveTo, patchItem } from '@/lib/list';
import { newButton } from '@/lib/pageForm';
import type { BlockProps, PageButton } from '@/types/pages';

const GRID = 'lg:grid lg:grid-cols-[16px_220px_minmax(0,1fr)_auto_38px] lg:items-center lg:gap-x-3';
/** On a computer the captions stand once above the rows. */
const FIELD = 'max-lg:order-1 max-lg:w-full lg:[&>label]:sr-only';

/** Buttons with links under a text: a row on a computer, a card on a phone. */
export function ButtonsField({ value: buttons, onChange, language }: BlockProps<PageButton[]>) {
  const sort = useDragSort((id, overId) => onChange(moveTo(buttons, id, overId)));

  return (
    <div className="buttons-field flex flex-col gap-2 max-lg:gap-3.5">
      {buttons.length > 0 && (
        <>
          <div className={`text-12 font-medium leading-[15px] text-ink-medium max-lg:hidden ${GRID}`}>
            <span className="col-start-2">Текст кнопки</span>
            <span>Посилання</span>
          </div>
          <ul data-sort-list className="flex flex-col gap-2 max-lg:gap-3.5">
            {buttons.map((button) => {
              const { id, text, url, isNewTab } = button;
              const name = text[language] || 'Нова кнопка';
              return (
                <li
                  key={id}
                  {...sort.rowProps(id)}
                  className={`max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-x-2.5 max-lg:gap-y-3 max-lg:rounded-8 max-lg:border max-lg:border-line max-lg:bg-white max-lg:p-3 ${GRID}`}
                >
                  <DragHandle name={name} {...sort.handleProps(id)} />
                  <p className="min-w-0 flex-1 text-14 font-semibold leading-[17px] [overflow-wrap:anywhere] lg:hidden">
                    {name}
                  </p>
                  <TextField
                    label="Текст кнопки"
                    placeholder="Наприклад, Детальніше"
                    value={text[language]}
                    onChange={(event) =>
                      onChange(patchItem(buttons, id, { text: { ...text, [language]: event.target.value } }))
                    }
                    className={FIELD}
                  />
                  <TextField
                    label="Посилання"
                    icon="link"
                    inputMode="url"
                    placeholder="Вставте посилання, https://"
                    value={url[language]}
                    onChange={(event) =>
                      onChange(patchItem(buttons, id, { url: { ...url, [language]: event.target.value.trim() } }))
                    }
                    className={FIELD}
                  />
                  <Checkbox
                    checked={isNewTab}
                    onChange={() => onChange(patchItem(buttons, id, { isNewTab: !isNewTab }))}
                    className="max-lg:order-1 max-lg:w-full max-lg:gap-2.5"
                  >
                    <span className="whitespace-nowrap text-12.5 leading-[15px] text-ink max-lg:text-14">
                      У новій вкладці
                    </span>
                  </Checkbox>
                  <IconButton
                    icon="trash"
                    tone="danger"
                    label={`Видалити кнопку: ${name}`}
                    onClick={() => onChange(buttons.filter((other) => other !== button))}
                    className="max-lg:!size-10"
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => onChange([...buttons, newButton()])}
        className="self-start max-lg:self-stretch"
      >
        Додати кнопку
      </Button>
    </div>
  );
}
