'use client';

import { NameUrlCard } from '@/components/sections/catalog/NameUrlCard';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { SeoCard } from '@/components/sections/catalog/SeoCard';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { useRecordForm } from '@/hooks/useRecordForm';
import { toSlug, translatedLanguages } from '@/lib/productForm';
import type { TagForm } from '@/types/blog';

export function TagEditor({ id, initialForm }: { id: string; initialForm: TagForm }) {
  const state = useRecordForm(initialForm);
  const { form, change, language } = state;

  return (
    <RecordPage
      isLong
      list="/blog/tags"
      id={id}
      words={{
        create: 'Новий тег',
        saved: 'Тег збережено',
        removed: `Тег «${initialForm.name.uk}» видалено`,
        remove: 'Видалити тег?',
      }}
      state={state}
      translated={translatedLanguages(form.name)}
      onSave={() => state.save('Вкажіть назву тегу', (next) => ({ ...next, slug: next.slug || toSlug(next.name.uk) }))}
      removeText="Статті залишаться на сайті."
    >
      <div className="tag-page flex flex-col gap-3.5 lg:mt-0.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <NameUrlCard
            name={form.name}
            slug={form.slug}
            folder="blog/"
            language={language}
            placeholder="Наприклад, Монтаж"
            error={state.nameError}
            onName={(name) => change({ name })}
            onSlug={(slug) => change({ slug })}
            className="order-2 xl:order-none"
          />
          <SeoCard
            title={form.seoTitle[language]}
            onTitle={(value) => change({ seoTitle: { ...form.seoTitle, [language]: value } })}
            description={form.seoDescription[language]}
            onDescription={(value) => change({ seoDescription: { ...form.seoDescription, [language]: value } })}
            className="order-3 xl:order-none"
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
        </div>
      </div>
    </RecordPage>
  );
}
