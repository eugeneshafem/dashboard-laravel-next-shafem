'use client';

import { NameUrlCard } from '@/components/sections/catalog/NameUrlCard';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { SeoCard } from '@/components/sections/catalog/SeoCard';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { Card } from '@/components/ui/Card';
import { PhotoField } from '@/components/ui/PhotoField';
import { RichEditor } from '@/components/ui/RichEditor';
import { Select } from '@/components/ui/Select';
import { useRecordForm } from '@/hooks/useRecordForm';
import { parentOptions, removeCategoryText } from '@/lib/categoryTree';
import { toSlug, translatedLanguages } from '@/lib/productForm';
import type { Category } from '@/types/catalog';
import type { CategoryForm } from '@/types/category-form';

type CategoryEditorProps = {
  id: string;
  initialForm: CategoryForm;
  categories: Category[];
  productCount: number;
};

export function CategoryEditor({ id, initialForm, categories, productCount }: CategoryEditorProps) {
  const state = useRecordForm(initialForm);
  const { form, change, language } = state;

  const editor = (label: string) => (
    <RichEditor
      label={label}
      value={form.text[language]}
      onChange={(html) => change({ text: { ...form.text, [language]: html } })}
      mobileMinHeight={300}
    />
  );
  const parent = {
    options: parentOptions(categories, id),
    value: form.parentId ?? '',
    onChange: (parentId: string) => change({ parentId: parentId || undefined }),
  };

  return (
    <RecordPage
      list="/products/categories"
      id={id}
      words={{
        create: 'Нова категорія',
        saved: 'Категорію збережено',
        removed: `Категорію «${initialForm.name.uk}» видалено`,
        remove: 'Видалити категорію',
      }}
      state={state}
      translated={translatedLanguages(form.name, form.text)}
      onSave={() =>
        state.save('Вкажіть назву категорії', (next) => ({ ...next, slug: next.slug || toSlug(next.name.uk) }))
      }
      removeText={removeCategoryText(productCount, categories.filter(({ parentId }) => parentId === id).length)}
    >
      <div className="category-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <NameUrlCard
            name={form.name}
            slug={form.slug}
            language={language}
            placeholder="Наприклад, Кутові"
            error={state.nameError}
            onName={(name) => change({ name })}
            onSlug={(slug) => change({ slug })}
            className="order-2 xl:order-none"
          >
            <Select label="Батьківська категорія" {...parent} className="lg:hidden" />
          </NameUrlCard>
          <Card isTight title="SEO текст" className="order-4 lg:hidden">
            {editor('Текст')}
          </Card>
          <SeoCard
            title={form.seoTitle[language]}
            onTitle={(value) => change({ seoTitle: { ...form.seoTitle, [language]: value } })}
            description={form.seoDescription[language]}
            onDescription={(value) => change({ seoDescription: { ...form.seoDescription, [language]: value } })}
            descriptionField="SEO текст"
            className="order-5 xl:order-none"
          >
            <div className="mt-2 max-lg:hidden">{editor('SEO текст')}</div>
          </SeoCard>
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          <StatusCard
            isActive={form.isActive}
            onActive={(isActive) => change({ isActive, isDraft: isActive ? false : form.isDraft })}
            isDraft={form.isDraft}
            onDraft={(isDraft) => change({ isDraft, isActive: isDraft ? false : form.isActive })}
            className="order-1 xl:order-none"
          />
          <Card isTight title="Батьківська категорія" className="order-2 xl:order-none max-lg:hidden">
            <Select ariaLabel="Батьківська категорія" {...parent} />
          </Card>
          <Card isTight title="Фото" className="order-3 xl:order-none">
            {/* BACKEND: upload the file and keep the returned address. */}
            <PhotoField
              isTall
              src={form.photo}
              alt={form.name.uk}
              onSelect={(file) => change({ photo: URL.createObjectURL(file) })}
              onRemove={() => change({ photo: undefined })}
            />
          </Card>
        </div>
      </div>
    </RecordPage>
  );
}
