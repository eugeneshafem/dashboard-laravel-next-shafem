'use client';

import { NameUrlCard } from '@/components/sections/catalog/NameUrlCard';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { SeoCard } from '@/components/sections/catalog/SeoCard';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Card } from '@/components/ui/Card';
import { PhotoField } from '@/components/ui/PhotoField';
import { RichEditor } from '@/components/ui/RichEditor';
import { useRecordForm } from '@/hooks/useRecordForm';
import { toSlug, translatedLanguages } from '@/lib/productForm';
import type { BrandForm } from '@/types/brand';

type BrandEditorProps = {
  /** Empty for a new brand. */
  id?: string;
  initialForm: BrandForm;
  isCopy?: boolean;
};

export function BrandEditor({ id, initialForm, isCopy }: BrandEditorProps) {
  const state = useRecordForm(initialForm);
  const { form, change, language } = state;
  const logoName = form.name.uk || 'Логотип';

  const editor = (label: string) => (
    <RichEditor
      label={label}
      value={form.text[language]}
      onChange={(html) => change({ text: { ...form.text, [language]: html } })}
      minHeight={320}
      mobileMinHeight={300}
    />
  );

  return (
    <RecordPage
      list="/products/brands"
      id={id}
      isCopy={isCopy}
      words={{
        create: 'Новий бренд',
        saved: 'Бренд збережено',
        removed: 'Бренд видалено',
        remove: 'Видалити бренд',
        copied: 'Бренд скопійовано',
        whose: 'бренду',
      }}
      state={state}
      translated={translatedLanguages(form.name, form.text)}
      onSave={() =>
        state.save('Вкажіть назву бренду', (next) => ({ ...next, slug: next.slug || toSlug(next.name.uk) }))
      }
    >
      <div className="brand-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <NameUrlCard
            name={form.name}
            slug={form.slug}
            folder="brand/"
            language={language}
            placeholder="Наприклад, AquaLine"
            error={state.nameError}
            onName={(name) => change({ name })}
            onSlug={(slug) => change({ slug })}
            className="order-2 xl:order-none"
          >
            <div className="max-lg:hidden">{editor('Опис')}</div>
          </NameUrlCard>
          <Card isTight title="Опис" className="order-4 lg:hidden">
            {editor('Текст')}
          </Card>
          <SeoCard
            title={form.seoTitle[language]}
            onTitle={(value) => change({ seoTitle: { ...form.seoTitle, [language]: value } })}
            description={form.seoDescription[language]}
            onDescription={(value) => change({ seoDescription: { ...form.seoDescription, [language]: value } })}
            descriptionField="Опис"
            className="order-5 xl:order-none"
          />
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          <StatusCard
            isActive={form.isActive}
            onActive={(isActive) => change({ isActive, isDraft: isActive ? false : form.isDraft })}
            isDraft={form.isDraft}
            onDraft={(isDraft) => change({ isDraft, isActive: isDraft ? false : form.isActive })}
            className="order-1 xl:order-none"
          />
          <Card isTight title="Логотип" className="order-3 xl:order-none">
            {/* BACKEND: upload the file and keep the returned address. */}
            <PhotoField
              what="логотип"
              removeLabel="Видалити"
              preview={form.logo && <BrandLogo isLarge logo={form.logo} name={logoName} />}
              onSelect={(file) => change({ logo: { src: URL.createObjectURL(file) } })}
              onRemove={() => change({ logo: undefined })}
            />
          </Card>
        </div>
      </div>
    </RecordPage>
  );
}
