'use client';

import { useState } from 'react';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextArea } from '@/components/ui/Field';
import { PageHead, type Crumb } from '@/components/ui/PageHead';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { isEmail, splitList } from '@/lib/validate';
import type { Recipients } from '@/types/notifications';

const FIELDS = [
  { key: 'email', title: 'E-mail', isValid: isEmail, error: 'Перевірте e-mail' },
  {
    key: 'telegram',
    title: 'Telegram',
    isValid: (name: string) => /^@\w{4,}$/.test(name),
    error: 'Вкажіть ім’я у форматі @name',
  },
] as const;

type RecipientsFormProps = { crumbs: Crumb[]; title: string; text: string; initialRecipients: Recipients };

/** Who gets the messages. Used for orders and requests. */
export function RecipientsForm({ crumbs, title, text, initialRecipients }: RecipientsFormProps) {
  const showToast = useToast();
  const [values, setValues] = useState(initialRecipients);
  const [errors, setErrors] = useState<Partial<Recipients>>({});

  // STUB: nothing is stored yet. BACKEND: send the values to the API.
  function save() {
    const found: Partial<Recipients> = {};
    for (const { key, isValid, error } of FIELDS) if (!splitList(values[key]).every(isValid)) found[key] = error;
    setErrors(found);
    if (!Object.keys(found).length) showToast('Зміни збережено');
  }
  const button = (
    <Button onClick={save} className="max-lg:grow">
      {TEXT.save}
    </Button>
  );

  return (
    <>
      <PageHead
        hasMobileText
        crumbs={crumbs}
        title={title}
        text={text}
        actions={button}
        className="max-lg:[&_h1]:text-22 max-lg:[&_h1]:leading-[27px]"
      />
      <div className="recipients grid grid-cols-2 gap-5 max-lg:grid-cols-1 max-lg:gap-3.5">
        {FIELDS.map(({ key, title: name }) => (
          <Card key={key} title={name}>
            <TextArea
              isAuto
              label="Кому надсилати"
              value={values[key]}
              error={errors[key]}
              onChange={(event) => {
                setValues({ ...values, [key]: event.target.value.replace(/\n/g, ' ') });
                setErrors({ ...errors, [key]: undefined });
              }}
              hint={
                <p className="pt-2 text-12.5 leading-[18px] text-ink-secondary max-lg:text-13 max-lg:leading-[16px]">
                  Можна вказати кількох отримувачів через кому.
                </p>
              }
            />
          </Card>
        ))}
      </div>
      <BottomBar>{button}</BottomBar>
    </>
  );
}
