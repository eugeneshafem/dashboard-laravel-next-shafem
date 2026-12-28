import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type WideCardProps = { title: string; children: ReactNode; className?: string };

/** White card on a computer. On a phone there is no frame: every row inside is a card of its own. */
export function WideCard({ title, children, className }: WideCardProps) {
  return (
    <section
      className={cn(
        'wide-card flex flex-col gap-3 lg:rounded-12 lg:border lg:border-line lg:bg-white lg:px-5 lg:pb-5 lg:pt-4 max-lg:gap-3.5',
        className,
      )}
    >
      <h2 className="mb-px text-15 font-semibold leading-[19px] max-lg:sr-only">{title}</h2>
      {children}
    </section>
  );
}

/** Row of the card: fields in one line on a computer, a card on a phone. */
export const ROW_CARD = 'max-lg:rounded-12 max-lg:border max-lg:border-line max-lg:bg-white';
/** Names of the fields stand above the columns, on a phone above every field. */
export const HIDDEN_LABEL = 'lg:[&>label]:sr-only';
export const HEAD_ROW = 'text-12 font-medium leading-[15px] text-ink-medium max-lg:hidden';
