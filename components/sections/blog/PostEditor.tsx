'use client';

import { NameUrlCard } from '@/components/sections/catalog/NameUrlCard';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { SeoCard } from '@/components/sections/catalog/SeoCard';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { CategoryPicker } from '@/components/sections/categories/CategoryPicker';
import { Card, DataRows } from '@/components/ui/Card';
import { DateField } from '@/components/ui/DateField';
import { PhotoField } from '@/components/ui/PhotoField';
import { RichEditor } from '@/components/ui/RichEditor';
import { Select } from '@/components/ui/Select';
import { SETTINGS } from '@/config/settings';
import { useRecordForm } from '@/hooks/useRecordForm';
import { formatMoment } from '@/lib/dates';
import { toSlug, translatedLanguages } from '@/lib/productForm';
import type { Author, PostForm, PostHistory, PostTag } from '@/types/blog';

type PostEditorProps = {
  /** Empty for a new article. */
  id?: string;
  initialForm: PostForm;
  tags: PostTag[];
  authors: Author[];
  isCopy?: boolean;
};

const historyRows = ({ addedBy, addedAt, changedBy, changedAt }: PostHistory) => [
  { label: addedBy.gender === 'female' ? 'Додала' : 'Додав', value: addedBy.name },
  { label: 'Додано', value: formatMoment(addedAt, ', ') },
  { label: changedBy.gender === 'female' ? 'Змінила' : 'Змінив', value: changedBy.name },
  { label: 'Змінено', value: formatMoment(changedAt, ', ') },
];

/** Page of an article: a saved one, a new one and a copy. */
export function PostEditor({ id, initialForm, tags, authors, isCopy }: PostEditorProps) {
  const state = useRecordForm(initialForm);
  const { form, saved, change, language } = state;
  const chosenTags = new Set(form.tags);

  return (
    <RecordPage
      isLong
      hasMobileTitle={!id && !isCopy}
      list="/blog"
      id={id}
      isCopy={isCopy}
      shopLink={{ label: 'Перейти на статтю', href: `${SETTINGS.shopUrl}/ua/blog/${saved.slug}` }}
      words={{
        create: 'Нова стаття',
        saved: 'Статтю збережено',
        removed: 'Статтю видалено',
        remove: 'Видалити статтю?',
        copied: 'Статтю скопійовано',
        whose: 'статті',
      }}
      state={state}
      translated={translatedLanguages(form.name, form.shortText, form.text)}
      onSave={() =>
        state.save('Вкажіть назву статті', (next) => ({ ...next, slug: next.slug || toSlug(next.name.uk) }))
      }
      removeText="Вона зникне із сайту."
    >
      {/* Until 1300px both columns are one list with the order of the phone design */}
      <div className="post-page flex flex-col gap-3.5 lg:mt-0.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <NameUrlCard
            isStacked
            name={form.name}
            slug={form.slug}
            folder="blog/"
            language={language}
            placeholder="Наприклад, Як вибрати піддон"
            error={state.nameError}
            onName={(name) => change({ name })}
            onSlug={(slug) => change({ slug })}
            className="order-2 xl:order-none"
          />
          <Card isTight title="Опис" className="order-6 xl:order-none">
            <RichEditor
              label="Короткий опис"
              placeholder="Одне-два речення для списку статей"
              value={form.shortText[language]}
              onChange={(html) => change({ shortText: { ...form.shortText, [language]: html } })}
              minHeight={140}
              mobileMinHeight={160}
            />
            <RichEditor
              label="Текст"
              placeholder="Напишіть статтю…"
              value={form.text[language]}
              onChange={(html) => change({ text: { ...form.text, [language]: html } })}
              minHeight={440}
              mobileMinHeight={300}
            />
          </Card>
          <SeoCard
            hasShortText
            title={form.seoTitle[language]}
            onTitle={(value) => change({ seoTitle: { ...form.seoTitle, [language]: value } })}
            description={form.seoDescription[language]}
            onDescription={(value) => change({ seoDescription: { ...form.seoDescription, [language]: value } })}
            descriptionField="Текст"
            className="order-7 xl:order-none"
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
          <Card isTight title="Публікація" className="order-3 xl:order-none">
            <Select
              label="Автор"
              options={authors.map(({ name }) => ({ value: name, label: name }))}
              value={form.author}
              onChange={(author) => change({ author })}
            />
            <DateField
              label="Дата публікації"
              value={form.publishedAt}
              onChange={(publishedAt) => publishedAt && change({ publishedAt })}
            />
          </Card>
          <Card isTight title="Теги" className="order-5 xl:order-none">
            <CategoryPicker
              look="tags"
              searchLabel="Знайти тег"
              categories={tags}
              chosen={chosenTags}
              onToggle={(tag) =>
                change({
                  tags: chosenTags.has(tag) ? form.tags.filter((item) => item !== tag) : [...form.tags, tag],
                })
              }
            />
          </Card>
          <Card isTight title="Обкладинка" className="order-4 xl:order-none">
            {/* BACKEND: upload the file and keep the returned address. */}
            <PhotoField
              src={form.photo}
              alt={form.name.uk}
              onSelect={(file) => change({ photo: URL.createObjectURL(file) })}
              onRemove={() => change({ photo: undefined })}
              className="max-lg:[&_.border-dashed]:h-[132px] max-lg:[&_img]:h-[200px] max-lg:[&_svg]:!block"
            />
          </Card>
          {id && form.history && (
            <Card isTight title="Історія" className="order-8 xl:order-none lg:[&_.data-rows]:gap-3.5">
              <DataRows rows={historyRows(form.history)} />
            </Card>
          )}
        </div>
      </div>
    </RecordPage>
  );
}
