import { Card } from '@/components/ui/Card';
import { TAG_LOOK, TagTextField, type TextTag } from '@/components/ui/TagTextField';
import { cn } from '@/lib/cn';
import { patchItem } from '@/lib/list';
import type { SeoTemplate } from '@/types/settings';
import type { SettingsTabProps } from './SettingsEditor';
import { HEAD_ROW, ROW_CARD, WideCard } from './WideCard';

const TAGS: (TextTag & { meaning: string })[] = [
  {
    key: 'h1',
    label: 'H1',
    source: 'поле «Назва»',
    meaning: 'Назва товару, категорії, бренду, статті, тегу або сторінки',
  },
  { key: 'title', label: 'Title', source: 'поле «Назва»', meaning: 'Те саме, що H1' },
  {
    key: 'short',
    label: 'Short description',
    source: 'поле «Короткий опис»',
    meaning: 'Короткий опис товару або статті',
  },
  {
    key: 'description',
    label: 'Description',
    source: 'поле «Повний опис» або «SEO текст»',
    meaning: 'Повний опис товару, текст статті або SEO текст категорії',
  },
  {
    key: 'site',
    label: 'Site name',
    source: 'вкладка «Контактна інформація»',
    meaning: 'Назва сайту з вкладки «Контактна інформація»',
  },
];

const FIELDS = [
  { key: 'title', label: 'SEO title' },
  { key: 'description', label: 'SEO description' },
] as const;
const GRID = 'lg:grid lg:grid-cols-[150px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-3.5';

/** «SEO»: templates for the pages without their own SEO. */
export function SeoTab({ form, change, language }: SettingsTabProps) {
  const { seo } = form;
  const setText = (row: SeoTemplate, key: 'title' | 'description', value: string) =>
    change({ seo: patchItem(seo, row.id, { [key]: { ...row[key], [language]: value } }) });

  return (
    <>
      <WideCard title="SEO за замовчуванням">
        <div aria-hidden="true" className={cn(GRID, HEAD_ROW)}>
          <span>Сторінки</span>
          {FIELDS.map(({ key, label }) => (
            <span key={key}>{label}</span>
          ))}
        </div>
        <ul className="flex flex-col gap-3 max-lg:gap-3.5">
          {seo.map((row) => (
            <li
              key={row.id}
              className={cn(
                'seo-template lg:items-center max-lg:flex max-lg:flex-col max-lg:gap-3.5 max-lg:p-4',
                GRID,
                ROW_CARD,
              )}
            >
              <h3 className="text-13 font-semibold leading-[16px] max-lg:text-16 max-lg:leading-[20px]">{row.name}</h3>
              {FIELDS.map(({ key, label }) => (
                <div key={key} className="flex min-w-0 flex-col gap-1.5">
                  <p aria-hidden="true" className="text-13 font-medium leading-[16px] text-ink-medium lg:hidden">
                    {label}
                  </p>
                  <TagTextField
                    label={`${label}: ${row.name}`}
                    tags={TAGS.filter((tag) => row.hasShortText || tag.key !== 'short')}
                    value={row[key][language]}
                    onChange={(value) => setText(row, key, value)}
                  />
                </div>
              ))}
            </li>
          ))}
        </ul>
        <p className="text-12.5 leading-[15px] text-ink-secondary max-lg:-order-1 max-lg:text-14 max-lg:leading-[17px]">
          Підставляється там, де SEO на самій сторінці не заповнене.
        </p>
      </WideCard>
      <Card isTight title="Що означають теги">
        <dl className="flex flex-col gap-3 max-lg:gap-3.5">
          {TAGS.map(({ key, label, meaning }) => (
            <div
              key={key}
              className="flex gap-3 text-13 leading-[16px] lg:items-center max-lg:flex-col max-lg:gap-1.5 max-lg:text-14 max-lg:leading-[17px]"
            >
              <dt className="flex w-[150px] shrink-0">
                <span className={cn(TAG_LOOK, 'max-lg:rounded-6 max-lg:px-[9px] max-lg:text-12.5')}>{label}</span>
              </dt>
              <dd className="max-lg:text-ink-secondary">{meaning}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  );
}
