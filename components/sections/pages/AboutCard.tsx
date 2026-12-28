import { Card } from '@/components/ui/Card';
import { FieldFrame, TextField } from '@/components/ui/Field';
import { PhotoTiles } from '@/components/ui/PhotoTiles';
import { RichEditor } from '@/components/ui/RichEditor';
import type { AboutSection, BlockProps } from '@/types/pages';
import { BlockTitle } from './BlockTitle';
import { ButtonsField } from './ButtonsField';

export function AboutCard({ value, onChange, language, className }: BlockProps<AboutSection> & { className?: string }) {
  const { title, text, photos, video, buttons } = value;
  const change = (values: Partial<AboutSection>) => onChange({ ...value, ...values });
  return (
    <Card isTight title="Про компанію" className={className}>
      <BlockTitle value={title} onChange={(next) => change({ title: next })} language={language} />
      <RichEditor
        label="Текст"
        placeholder="Введіть текст"
        value={text[language]}
        onChange={(html) => change({ text: { ...text, [language]: html } })}
        minHeight={280}
        mobileMinHeight={300}
      />
      <FieldFrame label="Фото" className="lg:gap-2">
        <PhotoTiles photos={photos} onChange={(next) => change({ photos: next })} />
      </FieldFrame>
      <TextField
        label="Відео, посилання на YouTube"
        type="url"
        placeholder="https://"
        value={video}
        onChange={(event) => change({ video: event.target.value })}
      />
      <ButtonsField value={buttons} onChange={(next) => change({ buttons: next })} language={language} />
    </Card>
  );
}
