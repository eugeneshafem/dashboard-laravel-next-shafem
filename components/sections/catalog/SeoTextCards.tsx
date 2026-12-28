import type { ComponentProps } from 'react';
import { Card } from '@/components/ui/Card';
import { RichEditor } from '@/components/ui/RichEditor';
import { SeoCard } from './SeoCard';

type SeoTextCardsProps = Omit<ComponentProps<typeof SeoCard>, 'children' | 'descriptionField' | 'hasShortText'> & {
  text: string;
  onText: (html: string) => void;
  /** Place of the text card on a phone. */
  textClassName?: string;
};

/** SEO with the text of the page: one card on a computer, two on a phone. */
export function SeoTextCards({ text, onText, textClassName, ...seo }: SeoTextCardsProps) {
  const editor = (label: string) => <RichEditor label={label} value={text} onChange={onText} mobileMinHeight={300} />;
  return (
    <>
      <SeoCard {...seo} descriptionField="SEO текст">
        <div className="mt-2 max-lg:hidden">{editor('SEO текст')}</div>
      </SeoCard>
      <Card isTight title="SEO текст" className={`lg:hidden ${textClassName ?? ''}`}>
        {editor('Текст')}
      </Card>
    </>
  );
}
