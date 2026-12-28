'use client';

import { HistoryCard } from '@/components/sections/catalog/HistoryCard';
import { NameUrlCard } from '@/components/sections/catalog/NameUrlCard';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { SeoTextCards } from '@/components/sections/catalog/SeoTextCards';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { Card } from '@/components/ui/Card';
import { RichEditor } from '@/components/ui/RichEditor';
import { UrlTabs } from '@/components/ui/Tabs';
import { useRecordForm } from '@/hooks/useRecordForm';
import { useUrlState } from '@/hooks/useUrlState';
import { HOME_ID, pageAddress } from '@/lib/pageForm';
import { toSlug, translatedLanguages } from '@/lib/productForm';
import type { PageForm } from '@/types/pages';
import type { ProductShort } from '@/types/product-form';
import { AboutCard } from './AboutCard';
import { AdvantagesCard } from './AdvantagesCard';
import { BannerCard } from './BannerCard';
import { ButtonsField } from './ButtonsField';
import { ProductsCard } from './ProductsCard';
import { QuestionsCard } from './QuestionsCard';

type PageEditorProps = {
  /** Empty for a new page. */
  id?: string;
  initialForm: PageForm;
  products: ProductShort[];
  isCopy?: boolean;
};

const MAIN_TAB = { value: 'main', label: 'Основне' };
const COMMON_TABS = [
  { value: 'faq', label: 'Питання та відповіді' },
  { value: 'seo', label: 'SEO' },
];
/** The opened tab is in the address: /pages/home?tab=banner */
const TABS = {
  page: [MAIN_TAB, ...COMMON_TABS],
  home: [
    MAIN_TAB,
    { value: 'banner', label: 'Банер' },
    { value: 'advantages', label: 'Переваги' },
    { value: 'products', label: 'Товари' },
    { value: 'about', label: 'Про компанію' },
    ...COMMON_TABS,
  ],
};

const PLACE = 'order-3 xl:order-none';

/** Page of the shop: the home page, a usual one, a new one and a copy. */
export function PageEditor({ id, initialForm, products, isCopy }: PageEditorProps) {
  const state = useRecordForm(initialForm);
  const { params, update } = useUrlState();
  const { form, saved, change, language } = state;
  const isHome = id === HOME_ID;
  const tabs = TABS[form.template];
  const tab = tabs.find(({ value }) => value === params.get('tab'))?.value ?? MAIN_TAB.value;

  function save() {
    const isSaved = state.save('Вкажіть назву сторінки', (next) => ({
      ...next,
      slug: isHome ? '' : next.slug || toSlug(next.name.uk),
    }));
    // The field with the error is on the first tab
    if (!isSaved && tab !== MAIN_TAB.value) update({ tab: null });
    return isSaved;
  }

  const content = (label: string) => (
    <>
      <RichEditor
        label={label}
        placeholder="Напишіть текст сторінки…"
        value={form.text[language]}
        onChange={(html) => change({ text: { ...form.text, [language]: html } })}
        minHeight={440}
        mobileMinHeight={300}
      />
      <ButtonsField value={form.buttons} onChange={(buttons) => change({ buttons })} language={language} />
    </>
  );

  return (
    <RecordPage
      isLong
      hasMobileTitle={!id && !isCopy}
      list="/pages"
      id={id}
      isCopy={isCopy}
      isPermanent={isHome}
      shopLink={{ label: 'Перейти на сторінку', href: pageAddress(saved.slug) }}
      words={{
        create: 'Нова сторінка',
        saved: 'Сторінку збережено',
        removed: 'Сторінку видалено',
        remove: 'Видалити сторінку?',
        copied: 'Сторінку скопійовано',
        whose: 'сторінки',
      }}
      state={state}
      translated={translatedLanguages(form.name, form.text)}
      onSave={save}
      removeText={`«${saved.name.uk}» зникне із сайту. Посилання на неї перестануть працювати.`}
    >
      {/* Until 1300px both columns are one list with the order of the phone design */}
      <div className="shop-page flex flex-col gap-3.5 lg:mt-0.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-4 xl:flex">
          <UrlTabs isLarge param="tab" tabs={tabs} label="Розділи сторінки" />
          {tab === 'main' && (
            <>
              <NameUrlCard
                name={form.name}
                slug={form.slug}
                isUrlFixed={isHome}
                language={language}
                placeholder="Наприклад, Гарантія"
                error={state.nameError}
                onName={(name) => change({ name })}
                onSlug={(slug) => change({ slug })}
                className={PLACE}
              >
                {form.template === 'page' && (
                  <div className="flex flex-col gap-3.5 max-lg:hidden">{content('Текст')}</div>
                )}
              </NameUrlCard>
              {form.template === 'page' && (
                <Card isTight title="Текст" className="order-4 lg:hidden">
                  {content('Текст сторінки')}
                </Card>
              )}
            </>
          )}
          {tab === 'banner' && (
            <BannerCard
              value={form.slides}
              onChange={(slides) => change({ slides })}
              language={language}
              className={PLACE}
            />
          )}
          {tab === 'advantages' && (
            <AdvantagesCard
              value={form.advantages}
              onChange={(advantages) => change({ advantages })}
              language={language}
              className={PLACE}
            />
          )}
          {tab === 'products' && (
            <ProductsCard
              value={form.products}
              onChange={(next) => change({ products: next })}
              language={language}
              products={products}
              className={PLACE}
            />
          )}
          {tab === 'about' && (
            <AboutCard
              value={form.about}
              onChange={(about) => change({ about })}
              language={language}
              className={PLACE}
            />
          )}
          {tab === 'faq' && (
            <QuestionsCard value={form.faq} onChange={(faq) => change({ faq })} language={language} className={PLACE} />
          )}
          {tab === 'seo' && (
            <SeoTextCards
              title={form.seoTitle[language]}
              onTitle={(value) => change({ seoTitle: { ...form.seoTitle, [language]: value } })}
              description={form.seoDescription[language]}
              onDescription={(value) => change({ seoDescription: { ...form.seoDescription, [language]: value } })}
              text={form.seoText[language]}
              onText={(html) => change({ seoText: { ...form.seoText, [language]: html } })}
              textClassName="order-4"
              className={PLACE}
            />
          )}
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          {!isHome && (
            <StatusCard
              isActive={form.isActive}
              onActive={(isActive) => change({ isActive, isDraft: isActive ? false : form.isDraft })}
              isDraft={form.isDraft}
              onDraft={(isDraft) => change({ isDraft, isActive: isDraft ? false : form.isActive })}
              className="order-2 xl:order-none"
            />
          )}
          {id && form.history && <HistoryCard history={form.history} className="order-5 xl:order-none" />}
        </div>
      </div>
    </RecordPage>
  );
}
