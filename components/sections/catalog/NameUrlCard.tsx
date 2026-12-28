import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { SETTINGS } from '@/config/settings';
import { cn } from '@/lib/cn';
import type { Language } from '@/types/language';
import type { ByLanguage } from '@/types/product-form';

type NameUrlCardProps = {
  name: ByLanguage;
  slug: string;
  /** Folder of the page in the shop: «brand/». */
  folder?: string;
  language: Language;
  placeholder?: string;
  error?: string;
  onName: (name: ByLanguage) => void;
  onSlug: (slug: string) => void;
  /** More fields under the first two. */
  children?: ReactNode;
  /** The address stands under the name on a computer too. */
  isStacked?: boolean;
  /** The home page: its address is always the same. */
  isUrlFixed?: boolean;
  className?: string;
};

/** «Основні дані» of a category or a brand: the name and the address. */
export function NameUrlCard({
  name,
  slug,
  folder = '',
  language,
  placeholder,
  error,
  onName,
  onSlug,
  children,
  isStacked,
  isUrlFixed,
  className,
}: NameUrlCardProps) {
  const address = `${SETTINGS.shopUrl}/${language === 'uk' ? 'ua' : language}/${folder}`;
  const url = {
    label: 'URL',
    placeholder: isUrlFixed ? undefined : 'створиться з назви',
    readOnly: isUrlFixed,
    value: slug,
    onChange: (event: { target: { value: string } }) => onSlug(event.target.value.replace(/\s+/g, '-')),
  };
  return (
    <Card isTight title="Основні дані" className={className}>
      <div className={cn('grid gap-3.5', !isStacked && 'lg:grid-cols-2')}>
        <TextField
          label="Назва"
          placeholder={placeholder}
          value={name[language]}
          error={language === 'uk' ? error : undefined}
          onChange={(event) => onName({ ...name, [language]: event.target.value })}
        />
        {/* A phone has no room for the whole address in the field */}
        <TextField {...url} prefix={address} className="max-lg:hidden" />
        <TextField
          {...url}
          hint={<p className="text-12 leading-[15px] text-ink-secondary [overflow-wrap:anywhere]">{address + slug}</p>}
          className="lg:hidden"
        />
      </div>
      {children}
    </Card>
  );
}
