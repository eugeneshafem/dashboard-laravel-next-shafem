import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { DateField } from '@/components/ui/DateField';
import { FieldFrame, TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Tabs';
import { SETTINGS } from '@/config/settings';
import { today } from '@/lib/dates';
import { formatTyped } from '@/lib/productForm';
import type { PriceGroup } from '@/types/catalog';
import type { Language } from '@/types/language';
import type { ProductForm } from '@/types/product-form';

export type MainErrors = { name?: string; code?: string; price?: string; saleTo?: string };

type ProductMainCardProps = {
  form: ProductForm;
  onChange: (values: Partial<ProductForm>) => void;
  language: Language;
  brands: string[];
  errors: MainErrors;
  className?: string;
};

const GROUPS: { key: PriceGroup; name: string }[] = [
  { key: 'retail', name: 'роздріб' },
  { key: 'wholesale', name: 'опт' },
];
const STOCK = [
  { value: 'yes', label: 'Є в наявності' },
  { value: 'no', label: 'Немає в наявності' },
] as const;

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 9);

export function ProductMainCard({ form, onChange, language, brands, errors, className }: ProductMainCardProps) {
  const { prices } = form;
  const address = `${SETTINGS.shopUrl}/${language === 'uk' ? 'ua' : language}/`;

  const setPrice = (group: PriceGroup, values: Partial<ProductForm['prices'][PriceGroup]>) =>
    onChange({ prices: { ...prices, [group]: { ...prices[group], ...values } } });

  const url = {
    value: form.slug,
    placeholder: 'створиться з назви',
    onChange: (event: { target: { value: string } }) => onChange({ slug: event.target.value.replace(/\s+/g, '-') }),
  };

  const dates = [
    { label: 'Акція з', placeholder: 'Відразу', key: 'saleFrom', error: undefined },
    { label: 'Акція до', placeholder: 'Безстроково', key: 'saleTo', error: errors.saleTo },
  ] as const;

  return (
    <Card isTight title="Основні дані" className={className}>
      <TextField
        label="Назва"
        placeholder="Наприклад, Душова кабіна 90×90 см"
        value={form.name[language]}
        error={language === 'uk' ? errors.name : undefined}
        onChange={(event) => onChange({ name: { ...form.name, [language]: event.target.value } })}
      />
      <div className="grid gap-3.5 lg:grid-cols-[150px_200px_minmax(0,1fr)] max-lg:grid-cols-2 max-lg:gap-x-3">
        <TextField
          label="Код товару"
          placeholder="AQ-0000"
          value={form.code}
          error={errors.code}
          onChange={(event) => onChange({ code: event.target.value })}
        />
        <Select
          label="Бренд"
          placeholder="Виберіть бренд"
          options={brands.map((brand) => ({ value: brand, label: brand }))}
          value={form.brand}
          onChange={(brand) => onChange({ brand })}
        />
        <TextField label="URL" prefix={address} {...url} className="max-lg:hidden" />
        <TextField
          label="URL"
          {...url}
          hint={
            <p className="text-12 leading-[15px] text-ink-secondary [overflow-wrap:anywhere]">{address + form.slug}</p>
          }
          className="col-span-2 lg:hidden"
        />
      </div>
      <div className="grid grid-cols-4 gap-3.5 max-lg:grid-cols-2 max-lg:gap-x-3">
        {GROUPS.map(({ key, name }) => (
          <div key={key} className="contents">
            <TextField
              label={`Ціна, ${name}`}
              placeholder="0"
              unit="₴"
              inputMode="numeric"
              value={formatTyped(prices[key].value)}
              error={key === 'retail' ? errors.price : undefined}
              onChange={(event) => setPrice(key, { value: digits(event.target.value) })}
            />
            <TextField
              label={
                <>
                  Акційна<span className="max-lg:hidden"> ціна</span>, {name}
                </>
              }
              placeholder="Без акції"
              unit="₴"
              inputMode="numeric"
              value={formatTyped(prices[key].sale)}
              onChange={(event) => setPrice(key, { sale: digits(event.target.value) })}
              inputClassName={prices[key].sale ? '!text-danger font-semibold max-lg:font-bold' : undefined}
              className="[&>label]:truncate"
            />
          </div>
        ))}
      </div>
      {/* On a phone the dates go first */}
      <div className="flex flex-wrap items-start gap-3.5 max-lg:gap-x-3">
        <FieldFrame label="Наявність" className="max-lg:order-2 max-lg:w-full">
          <Switch
            label="Наявність"
            tabs={STOCK}
            value={form.isInStock ? 'yes' : 'no'}
            onChange={(value) => onChange(value === 'yes' ? { isInStock: true } : { isInStock: false, stock: '0' })}
            className="lg:w-[274px] max-lg:!h-11"
          />
        </FieldFrame>
        <TextField
          label="Кількість"
          placeholder="0"
          unit="шт."
          inputMode="numeric"
          value={form.stock}
          onChange={(event) => {
            const stock = digits(event.target.value);
            onChange({ stock, isInStock: stock === '' || Number(stock) > 0 });
          }}
          className="lg:min-w-[100px] lg:flex-1 max-lg:order-3 max-lg:w-full"
        />
        {dates.map(({ key, ...field }) => (
          <DateField
            key={key}
            {...field}
            value={form[key]}
            onChange={(value) => onChange({ [key]: value })}
            hint={
              <Checkbox
                checked={!form[key]}
                onChange={() => onChange({ [key]: form[key] ? undefined : today() })}
                className="max-lg:gap-[7px]"
              >
                <span className="max-lg:text-12.5 max-lg:text-ink">Не встановлювати</span>
              </Checkbox>
            }
            className="lg:w-[190px] max-lg:order-1 max-lg:w-[calc(50%-6px)]"
          />
        ))}
      </div>
    </Card>
  );
}
