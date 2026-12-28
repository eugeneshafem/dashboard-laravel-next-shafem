'use client';

import Image from 'next/image';
import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DragHandle } from '@/components/ui/DragHandle';
import { TextArea, TextField } from '@/components/ui/Field';
import { FilePicker } from '@/components/ui/FilePicker';
import { IconButton } from '@/components/ui/IconButton';
import { PHOTO_TYPES } from '@/components/ui/PhotoField';
import { UploadButtons } from '@/components/ui/UploadButtons';
import { useDragSort } from '@/hooks/useDragSort';
import { moveTo, patchItem } from '@/lib/list';
import { newAdvantage } from '@/lib/pageForm';
import type { Advantage, BlockProps, PageForm } from '@/types/pages';
import { BlockTitle } from './BlockTitle';

const ICON_TYPES = ['image/svg+xml', ...PHOTO_TYPES];
const FIELD = 'max-lg:order-1 max-lg:w-full lg:[&>label]:sr-only';

type AdvantagesCardProps = BlockProps<PageForm['advantages']> & { className?: string };

export function AdvantagesCard({ value, onChange, language, className }: AdvantagesCardProps) {
  const { items } = value;
  const setItems = (next: Advantage[]) => onChange({ ...value, items: next });
  const sort = useDragSort((id, overId) => setItems(moveTo(items, id, overId)));

  return (
    <Card isTight title="Переваги" className={className}>
      <BlockTitle value={value.title} onChange={(title) => onChange({ ...value, title })} language={language} />
      {items.length > 0 && (
        <ul data-sort-list className="flex flex-col gap-2 max-lg:gap-3.5">
          {items.map((item) => {
            const { id, icon, title, text } = item;
            const name = title[language] || 'Нова перевага';
            const change = (values: Partial<Advantage>) => setItems(patchItem(items, id, values));
            // BACKEND: upload the file and keep the returned address.
            const setIcon = (file: File) => change({ icon: URL.createObjectURL(file) });
            return (
              <li
                key={id}
                {...sort.rowProps(id)}
                className="advantage flex items-center gap-3 rounded-10 border border-line bg-white p-3 max-lg:flex-wrap max-lg:gap-x-2.5"
              >
                <DragHandle name={name} {...sort.handleProps(id)} />
                {icon ? (
                  <>
                    <div className="flex shrink-0 flex-col gap-1.5">
                      <span className="flex size-16 items-center justify-center rounded-8 bg-accent-light max-lg:size-[52px]">
                        <Image
                          src={icon}
                          alt=""
                          width={24}
                          height={24}
                          unoptimized
                          className="size-[22px] object-contain max-lg:size-6"
                        />
                      </span>
                      <UploadButtons
                        types={ICON_TYPES}
                        what={`іконку: ${name}`}
                        onReplace={setIcon}
                        onRemove={() => change({ icon: undefined })}
                      />
                    </div>
                    <FilePicker types={ICON_TYPES} onPick={([file]) => setIcon(file)}>
                      {(open) => (
                        <Button variant="secondary" onClick={open} className="min-w-0 !shrink grow lg:hidden">
                          Замінити
                        </Button>
                      )}
                    </FilePicker>
                  </>
                ) : (
                  <FilePicker types={ICON_TYPES} onPick={([file]) => setIcon(file)}>
                    {(open) => (
                      <button
                        type="button"
                        aria-label={`Додати іконку: ${name}`}
                        onClick={open}
                        className="flex shrink-0 items-center gap-2.5 max-lg:grow"
                      >
                        <span className="fill flex size-16 flex-col items-center justify-center gap-[3px] rounded-8 border border-dashed border-line-upload bg-surface text-11 font-medium leading-[13px] [--fill:theme(colors.surface.hover)] max-lg:size-[52px] max-lg:border-line-check max-lg:bg-white">
                          <Icon name="uploadPhoto" size={18} stroke={1.35} />
                          <span className="max-lg:hidden">Іконка</span>
                        </span>
                        <span className="text-14 font-medium text-ink-medium lg:hidden">Додати іконку</span>
                      </button>
                    )}
                  </FilePicker>
                )}
                <TextField
                  label="Назва"
                  placeholder="Заголовок"
                  value={title[language]}
                  onChange={(event) => change({ title: { ...title, [language]: event.target.value } })}
                  className={`shrink-0 lg:w-[250px] ${FIELD}`}
                />
                <TextArea
                  isAuto
                  label="Текст"
                  placeholder="Короткий текст"
                  value={text[language]}
                  onChange={(event) => change({ text: { ...text, [language]: event.target.value } })}
                  className={`lg:grow ${FIELD}`}
                />
                <IconButton
                  icon="trash"
                  tone="danger"
                  label={`Видалити перевагу: ${name}`}
                  onClick={() => setItems(items.filter((other) => other !== item))}
                />
              </li>
            );
          })}
        </ul>
      )}
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => setItems([...items, newAdvantage()])}
        className="self-start max-lg:self-stretch"
      >
        Додати перевагу
      </Button>
    </Card>
  );
}
