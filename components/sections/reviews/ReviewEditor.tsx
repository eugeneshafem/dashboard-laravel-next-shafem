'use client';

import { useState } from 'react';
import { RecordPage } from '@/components/sections/catalog/RecordPage';
import { Card } from '@/components/ui/Card';
import { DateField } from '@/components/ui/DateField';
import { TextArea, TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { StarsField } from '@/components/ui/Stars';
import { useRecordForm } from '@/hooks/useRecordForm';
import { cn } from '@/lib/cn';
import { REVIEW_STATES } from '@/lib/reviewOptions';
import { isEmail } from '@/lib/validate';
import type { Review, ReviewProduct } from '@/types/reviews';
import { ReviewPhotos } from './ReviewPhotos';
import { ReviewProductCard } from './ReviewProductCard';

type ReviewEditorProps = {
  /** Empty for a new review. */
  id?: string;
  initialForm: Review;
  products: ReviewProduct[];
  isCopy?: boolean;
};

type Errors = Partial<Record<'rating' | 'text' | 'product' | 'email' | 'date', string>>;

function check({ rating, text, productId, email, date }: Review): Errors {
  return {
    ...(!rating && { rating: 'Поставте оцінку' }),
    ...(!text.trim() && { text: 'Введіть текст відгуку' }),
    ...(!productId && { product: 'Виберіть товар' }),
    ...(email.trim() && !isEmail(email) && { email: 'Перевірте e-mail' }),
    ...(!date && { date: 'Вкажіть дату' }),
  };
}

export function ReviewEditor({ id, initialForm, products, isCopy }: ReviewEditorProps) {
  const state = useRecordForm(initialForm);
  const { form, change } = state;
  const [isChecked, setIsChecked] = useState(false);
  const errors = isChecked ? check(form) : {};

  function save() {
    setIsChecked(true);
    const hasErrors = Object.keys(check(form)).length > 0;
    // The name is checked by the form itself, so all the errors are shown at once
    return state.save('Вкажіть ім’я покупця', undefined, hasErrors);
  }

  return (
    <RecordPage
      hasMobileTitle={!id && !isCopy}
      list="/products/reviews"
      id={id}
      isCopy={isCopy}
      words={{
        create: 'Новий відгук',
        saved: 'Відгук збережено',
        removed: 'Відгук видалено',
        remove: 'Видалити відгук',
        copied: 'Відгук скопійовано',
        whose: 'відгуку',
      }}
      state={state}
      onSave={save}
    >
      <div className="review-page flex flex-col gap-3.5 lg:gap-5 xl:flex-row">
        <div className="contents min-w-0 grow flex-col gap-5 xl:flex">
          <Card isTight title="Відгук" className="order-3 xl:order-none">
            <StarsField
              label="Оцінка"
              value={form.rating}
              onChange={(rating) => change({ rating })}
              error={errors.rating}
            />
            <TextArea
              label="Текст відгуку"
              placeholder="Введіть текст відгуку"
              value={form.text}
              error={errors.text}
              onChange={(event) => change({ text: event.target.value })}
              className={cn(
                '[&_textarea]:h-[120px] [&_textarea]:leading-[21px] max-lg:[&_textarea]:leading-[18px]',
                (id || isCopy) && 'max-lg:[&_textarea]:h-[176px]',
              )}
            />
            <ReviewPhotos
              photos={form.photos}
              hasStub={Boolean(id || isCopy)}
              onChange={(photos) => change({ photos })}
            />
          </Card>
          <Card isTight title="Відповідь магазину" className="order-4 xl:order-none">
            <div id="answer" className="scroll-mt-32">
              <TextArea
                aria-label="Відповідь магазину"
                placeholder="Покупець побачить відповідь під своїм відгуком."
                value={form.answer}
                onChange={(event) => change({ answer: event.target.value })}
                className="[&_textarea]:h-[100px] [&_textarea]:leading-[21px] max-lg:[&_textarea]:h-[110px] max-lg:[&_textarea]:leading-[18px]"
              />
            </div>
          </Card>
        </div>
        <div className="contents w-[320px] shrink-0 flex-col gap-5 xl:flex xxl:w-[400px]">
          <Card isTight title="Статус" className="order-1 xl:order-none">
            <Select
              ariaLabel="Статус відгуку"
              sheetTitle="Статус відгуку"
              options={REVIEW_STATES}
              value={form.state}
              onChange={(next) => change({ state: next })}
              className="lg:[&_button>.rounded-full]:hidden"
            />
          </Card>
          <ReviewProductCard
            products={products}
            productId={form.productId}
            onChange={id || isCopy ? undefined : (productId) => change({ productId })}
            error={errors.product}
            className="order-2 xl:order-none"
          />
          <Card isTight title="Покупець" className="order-5 xl:order-none">
            <TextField
              label="Ім’я та прізвище"
              placeholder="Наприклад, Ірина Мельник"
              value={form.name}
              error={state.nameError}
              onChange={(event) => change({ name: event.target.value })}
            />
            <TextField
              label="E-mail"
              type="email"
              placeholder="Необов’язково"
              value={form.email}
              error={errors.email}
              onChange={(event) => change({ email: event.target.value })}
            />
            <DateField
              label="Дата"
              value={form.date}
              error={errors.date}
              onChange={(date) => change({ date: date ?? '' })}
            />
          </Card>
        </div>
      </div>
    </RecordPage>
  );
}
