'use client';

import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { PhotoField } from '@/components/ui/PhotoField';
import { RichEditor } from '@/components/ui/RichEditor';
import { SortableBlocks } from '@/components/ui/SortableBlocks';
import { patchItem } from '@/lib/list';
import { newSlide } from '@/lib/pageForm';
import type { BlockProps, Slide } from '@/types/pages';
import { ButtonsField } from './ButtonsField';

export function BannerCard({
  value: slides,
  onChange,
  language,
  className,
}: BlockProps<Slide[]> & { className?: string }) {
  return (
    <Card isTight title="Банер" className={className}>
      <SortableBlocks
        items={slides}
        onChange={onChange}
        title={({ title }) => title[language] || 'Новий слайд'}
        photo={({ photo }) => photo}
        addLabel="Додати слайд"
        create={newSlide}
      >
        {({ id, photo, title, text, buttons }) => {
          const change = (values: Partial<Slide>) => onChange(patchItem(slides, id, values));
          return (
            <>
              <div className="flex gap-4 max-lg:flex-col max-lg:gap-3.5">
                {/* BACKEND: upload the file and keep the returned address. */}
                <PhotoField
                  src={photo}
                  alt={title[language]}
                  onSelect={(file) => change({ photo: URL.createObjectURL(file) })}
                  onRemove={() => change({ photo: undefined })}
                  className="slide-photo shrink-0 lg:w-[300px] max-lg:[&>button]:h-[150px] lg:[&>div]:gap-2.5 [&_img]:h-[160px] [&_img]:rounded-8 max-lg:[&_img]:h-[166px] max-lg:[&_svg]:!block"
                />
                <TextField
                  label="Заголовок"
                  placeholder="Введіть заголовок"
                  value={title[language]}
                  onChange={(event) => change({ title: { ...title, [language]: event.target.value } })}
                  className="grow"
                />
              </div>
              <RichEditor
                label="Текст"
                placeholder="Введіть текст"
                value={text[language]}
                onChange={(html) => change({ text: { ...text, [language]: html } })}
                minHeight={160}
                mobileMinHeight={300}
              />
              <ButtonsField value={buttons} onChange={(next) => change({ buttons: next })} language={language} />
            </>
          );
        }}
      </SortableBlocks>
    </Card>
  );
}
