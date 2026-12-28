'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { NameUrlCard } from '@/components/sections/catalog/NameUrlCard';
import { SeoCard } from '@/components/sections/catalog/SeoCard';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EditHead } from '@/components/ui/EditHead';
import { PhotoField } from '@/components/ui/PhotoField';
import { RichEditor } from '@/components/ui/RichEditor';
import { Select } from '@/components/ui/Select';
import { LanguageTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { parentOptions, removeCategoryText } from '@/lib/categoryTree';
import { pageCrumbs } from '@/lib/menu';
import { toSlug, translatedLanguages } from '@/lib/productForm';
import type { Category } from '@/types/catalog';
import type { CategoryForm } from '@/types/category-form';
import type { Language } from '@/types/language';

const LIST = '/products/categories';

type CategoryEditorProps = {
  id: string;
  initialForm: CategoryForm;
  categories: Category[];
  productCount: number;
};

export function CategoryEditor({ id, initialForm, categories, productCount }: CategoryEditorProps) {
  const router = useRouter();
  const showToast = useToast();
  const [form, setForm] = useState(initialForm);
  const [language, setLanguage] = useState<Language>('uk');
  const [error, setError] = useState<string>();
  const [isRemoving, setIsRemoving] = useState(false);
  const change = (values: Partial<CategoryForm>) => setForm((prev) => ({ ...prev, ...values }));
  /** Changes the text of the opened language. */
  const changeText = (key: 'text' | 'seoTitle' | 'seoDescription', value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: { ...prev[key], [language]: value } }));

  /** STUB: nothing is stored yet. BACKEND: update the category. */
  function save() {
    if (!form.name.uk.trim()) {
      setLanguage('uk');
      setError('Вкажіть назву категорії');
      return;
    }
    if (!form.slug) change({ slug: toSlug(form.name.uk) });
    showToast('Категорію збережено');
  }

  const editor = (label: string) => (
    <RichEditor
      label={label}
      value={form.text[language]}
      onChange={(html) => changeText('text', html)}
      mobileMinHeight={300}
    />
  );
  const parent = {
    options: parentOptions(categories, id),
    value: form.parentId ?? '',
    onChange: (parentId: string) => change({ parentId: parentId || undefined }),
  };
  const removeButton = (
    <Button variant="danger" icon="trash" onClick={() => setIsRemoving(true)}>
      {TEXT.remove}
    </Button>
  );

  return (
    <>
      <EditHead
        crumbs={pageCrumbs(LIST, initialForm.name.uk)}
        backHref={LIST}
        actions={
          <>
            {removeButton}
            <Button onClick={save}>{TEXT.save}</Button>
          </>
        }
      />
      <LanguageTabs value={language} onChange={setLanguage} translated={translatedLanguages(form.name, form.text)} />
      <div className="category-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <NameUrlCard
            name={form.name}
            slug={form.slug}
            language={language}
            placeholder="Наприклад, Кутові"
            error={error}
            onName={(name) => {
              change({ name });
              setError(undefined);
            }}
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
            onTitle={(value) => changeText('seoTitle', value)}
            description={form.seoDescription[language]}
            onDescription={(value) => changeText('seoDescription', value)}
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
      <BottomBar>
        <div className="flex grow gap-2.5 [&>*]:flex-1">
          {removeButton}
          <Button onClick={save}>{TEXT.save}</Button>
        </div>
      </BottomBar>
      <ConfirmModal
        isOpen={isRemoving}
        onClose={() => setIsRemoving(false)}
        onConfirm={() => {
          showToast(`Категорію «${initialForm.name.uk}» видалено`);
          router.push(LIST);
        }}
        title={`Видалити категорію «${initialForm.name.uk}»?`}
        text={removeCategoryText(productCount, categories.filter(({ parentId }) => parentId === id).length)}
      />
    </>
  );
}
