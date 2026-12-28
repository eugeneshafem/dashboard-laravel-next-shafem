import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { SeoTagField, type SeoTag, type SeoValue } from '@/components/ui/SeoTagField';

const TITLE_TAGS: SeoTag[] = [
  { key: 'h1', label: 'H1', source: 'поле «Назва»' },
  { key: 'title', label: 'Title', source: 'поле «Назва»' },
  { key: 'short', label: 'Short description', source: 'поле «Короткий опис»' },
  {
    key: 'site',
    label: 'Site name',
    source: (
      <>
        <span className="max-lg:hidden">назва </span>із «Загальних налаштувань»
      </>
    ),
  },
];

type SeoCardProps = {
  title: SeoValue;
  onTitle: (value: SeoValue) => void;
  description: SeoValue;
  onDescription: (value: SeoValue) => void;
  /** Field that fills the Description tag: «Повний опис». */
  descriptionField: string;
  /** Only products have a short description. */
  hasShortText?: boolean;
  /** Text editor of the category. */
  children?: ReactNode;
  className?: string;
};

export function SeoCard({
  title,
  onTitle,
  description,
  onDescription,
  descriptionField,
  hasShortText,
  children,
  className,
}: SeoCardProps) {
  return (
    <Card isTight title="SEO" className={className}>
      <SeoTagField
        label="SEO title"
        tags={TITLE_TAGS.filter(({ key }) => hasShortText || key !== 'short')}
        value={title}
        onChange={onTitle}
      />
      <div className="lg:mt-2">
        <SeoTagField
          label="SEO description"
          tags={[{ key: 'description', label: 'Description', source: `поле «${descriptionField}»` }]}
          value={description}
          onChange={onDescription}
        />
      </div>
      {children}
    </Card>
  );
}
