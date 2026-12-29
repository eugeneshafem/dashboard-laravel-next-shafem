'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { CategoryPicker } from '@/components/sections/categories/CategoryPicker';
import { SeoCard } from '@/components/sections/catalog/SeoCard';
import { StatusCard } from '@/components/sections/catalog/StatusCard';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { DuplicateButton } from '@/components/ui/DuplicateButton';
import { EditHead } from '@/components/ui/EditHead';
import { FieldFrame, TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { PhotoField } from '@/components/ui/PhotoField';
import { PhotoGallery } from '@/components/ui/PhotoGallery';
import { RichEditor } from '@/components/ui/RichEditor';
import { LanguageTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Tooltip } from '@/components/ui/Tooltip';
import { SETTINGS } from '@/config/settings';
import { TEXT } from '@/config/texts';
import { pageCrumbs } from '@/lib/menu';
import { toSlug, translatedLanguages } from '@/lib/productForm';
import type { Attribute, AttributeValue, ProductOption } from '@/types/attributes';
import type { Category } from '@/types/catalog';
import type { Language } from '@/types/language';
import type { ProductForm, ProductShort, Store } from '@/types/product-form';
import { CopyWindow } from '@/components/sections/catalog/CopyWindow';
import { ProductAttributesCard } from './ProductAttributesCard';
import { ProductMainCard, type MainErrors } from './ProductMainCard';
import { ProductOptionsCard } from './ProductOptionsCard';
import { RelatedCard } from './RelatedCard';

const LIST = '/products';

export type ProductSources = {
  categories: Category[];
  attributes: Attribute[];
  options: ProductOption[];
  brands: string[];
  stores: Store[];
  products: ProductShort[];
};

type ProductEditorProps = {
  /** Empty for a new product. */
  id?: string;
  initialForm: ProductForm;
  sources: ProductSources;
  /** The page is a copy that was just made. */
  isCopy?: boolean;
};

type WithValues = { id: string; values: AttributeValue[] };
const withValue = <Item extends WithValues>(items: Item[], id: string, value: AttributeValue): Item[] =>
  items.map((item) => (item.id === id ? { ...item, values: [...item.values, value] } : item));

function validate(form: ProductForm): MainErrors {
  const errors: MainErrors = {};
  if (!form.name.uk.trim()) errors.name = 'Вкажіть назву товару';
  if (!form.code.trim()) errors.code = 'Вкажіть код';
  if (!Number(form.prices.retail.value)) errors.price = 'Вкажіть ціну';
  if (form.saleFrom && form.saleTo && form.saleTo < form.saleFrom) errors.saleTo = 'Кінець раніше за початок';
  return errors;
}

/** Page of a product: the same screen for a saved one, a new one and a copy. */
export function ProductEditor({ id, initialForm, sources, isCopy }: ProductEditorProps) {
  const router = useRouter();
  const showToast = useToast();
  const [saved, setSaved] = useState(initialForm);
  const [form, setForm] = useState(initialForm);
  const [attributes, setAttributes] = useState(sources.attributes);
  const [options, setOptions] = useState(sources.options);
  const [language, setLanguage] = useState<Language>('uk');
  const [errors, setErrors] = useState<MainErrors>({});
  const [isCopying, setIsCopying] = useState(false);
  const change = (values: Partial<ProductForm>) => setForm((prev) => ({ ...prev, ...values }));
  /** Changes the text of the opened language. */
  const changeText = (key: 'shortText' | 'fullText' | 'seoTitle' | 'seoDescription', value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: { ...prev[key], [language]: value } }));
  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);
  const chosenCategories = useMemo(() => new Set(form.categories), [form.categories]);
  const products = useMemo(() => sources.products.filter((product) => product.id !== id), [sources.products, id]);

  useEffect(() => {
    if (isCopy) showToast('Товар скопійовано');
    // Only once, when the copy opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** STUB: nothing is stored yet. BACKEND: create or update the product. */
  function save() {
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      if (found.name) setLanguage('uk');
      showToast('Перевірте поля з помилками', { tone: 'error' });
      return false;
    }
    const next = { ...form, slug: form.slug || toSlug(form.name.uk) };
    setForm(next);
    setSaved(next);
    showToast('Товар збережено');
    return true;
  }

  function submit() {
    if (save() && !id) router.push(LIST);
  }

  // BACKEND: the copy is made by the server, then its own page opens.
  const openCopy = () => router.push(`${LIST}/new?copy=${id}`);

  const languages = (
    <LanguageTabs
      value={language}
      onChange={setLanguage}
      translated={translatedLanguages(form.name, form.shortText, form.fullText)}
    />
  );
  const shopLink = {
    icon: 'link',
    label: 'Перейти на товар',
    href: `${SETTINGS.shopUrl}/ua/${saved.slug}`,
    target: '_blank',
    rel: 'noopener noreferrer',
  } as const;
  const duplicate = () => (isDirty ? setIsCopying(true) : openCopy());

  return (
    <>
      <EditHead
        isSticky
        crumbs={pageCrumbs(LIST, saved.name.uk || 'Новий товар')}
        backHref={LIST}
        mobileActions={
          id && (
            <>
              <IconButton {...shopLink} iconSize={18} />
              <IconButton icon="copy" iconSize={18} label="Дублювати товар" onClick={duplicate} />
            </>
          )
        }
        actions={
          <>
            {languages}
            {id && (
              <>
                <Tooltip text={shopLink.label} placement="bottom">
                  <IconButton {...shopLink} title="" />
                </Tooltip>
                <DuplicateButton label="Дублювати товар" onClick={duplicate} />
              </>
            )}
            <Button variant="secondary" href={LIST}>
              {TEXT.cancel}
            </Button>
            <Button onClick={submit}>{TEXT.save}</Button>
          </>
        }
      />
      <div className="lg:hidden">{languages}</div>

      {/* Until 1300px both columns are one list with the order of the phone design */}
      <div className="product-page flex flex-col gap-3.5 lg:mt-0.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <ProductMainCard
            form={form}
            onChange={change}
            language={language}
            brands={sources.brands}
            errors={errors}
            className="order-2 xl:order-none"
          />
          <Card isTight title="Опис" className="order-5 xl:order-none">
            <RichEditor
              label="Короткий опис"
              placeholder="Одне-два речення для картки в каталозі"
              value={form.shortText[language]}
              onChange={(html) => changeText('shortText', html)}
              minHeight={138}
              mobileMinHeight={160}
            />
            <div className="lg:mt-0.5">
              <RichEditor
                label="Повний опис"
                placeholder="Розкажіть про товар докладно…"
                value={form.fullText[language]}
                onChange={(html) => changeText('fullText', html)}
                minHeight={318}
                mobileMinHeight={300}
              />
            </div>
          </Card>
          <ProductAttributesCard
            rows={form.attributes}
            onChange={(rows) => change({ attributes: rows })}
            attributes={attributes}
            onAddValue={(attributeId, name) => {
              const value = { id: `new-${Date.now()}`, name: { uk: name } };
              setAttributes(withValue(attributes, attributeId, value));
              return value.id;
            }}
            className="order-6 xl:order-none"
          />
          <ProductOptionsCard
            rows={form.options}
            onChange={(rows) => change({ options: rows })}
            options={options}
            onAddValue={(optionId, name) => {
              const value = { id: `new-${Date.now()}`, name: { uk: name } };
              setOptions(withValue(options, optionId, value));
              return value.id;
            }}
            className="order-7 xl:order-none"
          />
          <RelatedCard
            products={products}
            chosenIds={form.related}
            onChange={(related) => change({ related })}
            className="order-8 xl:order-none"
          />
          <SeoCard
            hasShortText
            title={form.seoTitle[language]}
            onTitle={(value) => changeText('seoTitle', value)}
            description={form.seoDescription[language]}
            onDescription={(value) => changeText('seoDescription', value)}
            descriptionField="Повний опис"
            className="order-10 xl:order-none"
          />
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          <StatusCard
            isActive={form.isActive}
            // A product on the site is not a draft, and a draft is not on the site
            onActive={(isActive) => change({ isActive, isDraft: isActive ? false : form.isDraft })}
            isDraft={form.isDraft}
            onDraft={(isDraft) => change({ isDraft, isActive: isDraft ? false : form.isActive })}
            className="order-1 xl:order-none"
          />
          <Card isTight title="Фото і відео" className="order-3 xl:order-none">
            {/* CLIENT: the main photo and the others are separate, no photo moves from one place to the other */}
            <FieldFrame label="Головне фото">
              {/* BACKEND: upload the file and keep the returned address. */}
              <PhotoField
                isTall
                src={form.photo}
                alt={form.name.uk}
                what="головне фото"
                onSelect={(file) => change({ photo: URL.createObjectURL(file) })}
                onRemove={() => change({ photo: undefined })}
              />
            </FieldFrame>
            <FieldFrame label="Додаткові фото">
              <PhotoGallery photos={form.photos} onChange={(photos) => change({ photos })} />
            </FieldFrame>
            <TextField
              label="Відео, посилання на YouTube"
              type="url"
              placeholder="https://"
              value={form.video}
              onChange={(event) => change({ video: event.target.value })}
            />
          </Card>
          <Card isTight title="Категорії" className="order-4 xl:order-none">
            <CategoryPicker
              look="page"
              categories={sources.categories}
              chosen={chosenCategories}
              onToggle={(category) =>
                change({
                  categories: chosenCategories.has(category)
                    ? form.categories.filter((item) => item !== category)
                    : [...form.categories, category],
                })
              }
              main={{
                id: form.categories[0],
                onChange: (category) =>
                  change({ categories: [category, ...form.categories.filter((item) => item !== category)] }),
              }}
            />
          </Card>
          <Card isTight title="Магазини" className="order-9 xl:order-none">
            {sources.stores.map((store) => (
              <Checkbox
                key={store.id}
                checked={form.stores.includes(store.id)}
                onChange={() =>
                  change({
                    stores: form.stores.includes(store.id)
                      ? form.stores.filter((item) => item !== store.id)
                      : [...form.stores, store.id],
                  })
                }
                className="!items-start gap-2.5"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="text-13 font-medium leading-[16px] text-ink max-lg:text-14">{store.name}</span>
                  <span className="text-12.5 leading-[15px] text-ink-secondary max-lg:text-13">{store.address}</span>
                </span>
              </Checkbox>
            ))}
          </Card>
        </div>
      </div>

      <BottomBar>
        <Button variant="secondary" href={LIST} className="flex-1">
          {TEXT.cancel}
        </Button>
        <Button onClick={submit} className="flex-1">
          {TEXT.save}
        </Button>
      </BottomBar>
      <CopyWindow
        isOpen={isCopying}
        onClose={() => setIsCopying(false)}
        onSkip={openCopy}
        onSave={() => {
          setIsCopying(false);
          if (save()) openCopy();
        }}
      />
    </>
  );
}
