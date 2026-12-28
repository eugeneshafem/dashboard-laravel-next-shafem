'use client';

import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { CommentsCard } from '@/components/sections/comments/CommentsCard';
import { Badge } from '@/components/ui/Badge';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { CopyButton } from '@/components/ui/CopyButton';
import { PageLink } from '@/components/ui/PageLink';
import { PhoneLink } from '@/components/ui/PhoneLink';
import { RecordHead } from '@/components/ui/RecordHead';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { formatDay, formatTime, toMoment } from '@/lib/dates';
import { pageCrumbs } from '@/lib/menu';
import { REQUEST_STATES, requestState } from '@/lib/requestOptions';
import type { FormRequest } from '@/types/requests';

type Row = { label: string; value: ReactNode; copy?: ReactNode; isStrong?: boolean; isLong?: boolean };

/** Fields of the form. Empty ones are not shown: every form has its own set. */
function formRows({ name, phone, email, form, page, interest, message }: FormRequest): Row[] {
  const rows: (Row | false)[] = [
    { label: 'Ім’я', value: name, isStrong: true },
    {
      label: 'Телефон',
      value: <PhoneLink phone={phone} />,
      copy: <CopyButton look="field" text={phone} label="Копіювати телефон" message="Телефон скопійовано" />,
    },
    Boolean(email) && {
      label: 'E-mail',
      value: email,
      copy: <CopyButton look="field" text={email} label="Копіювати e-mail" message="E-mail скопійовано" />,
    },
    { label: 'Форма', value: form },
    { label: 'Сторінка', value: <PageLink href={page} /> },
    Boolean(interest) && { label: 'Що цікавить', value: interest },
    Boolean(message) && { label: 'Повідомлення', value: message, isLong: true },
  ];
  return rows.filter((row) => row !== false);
}

type RequestViewProps = {
  initialRequest: FormRequest;
  /** Author of new comments. */
  userName: string;
};

/** Request page: what the buyer wrote, the status and the comments of the managers. */
export function RequestView({ initialRequest, userName }: RequestViewProps) {
  const router = useRouter();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [request, setRequest] = useState(initialRequest);
  const [state, setState] = useState(initialRequest.state);
  const [isRemoving, setIsRemoving] = useState(false);
  const saved = requestState(request.state);

  function save() {
    setRequest({ ...request, state });
    showToast('Зміни збережено');
  }

  const actions = (
    <>
      <Button variant="danger" icon="trash" onClick={() => setIsRemoving(true)} className="max-lg:flex-1">
        {TEXT.remove}
      </Button>
      <Button onClick={save} className="max-lg:flex-1">
        {TEXT.save}
      </Button>
    </>
  );

  return (
    <>
      <RecordHead
        hasInlineMeta
        crumbs={pageCrumbs('/requests', `№${request.id}`)}
        backHref="/requests"
        title={`Заявка №${request.id}`}
        badges={
          <>
            <Badge tone={saved.tone} className="max-lg:h-[23px] max-lg:text-12.5">
              {saved.label}
            </Badge>
            {request.comments.length > 0 && (
              <Badge tone="draft" className="gap-1.5 max-lg:h-[25px] max-lg:text-12.5">
                <Icon name="comment" size={13} className="max-lg:hidden" />Є коментар
              </Badge>
            )}
          </>
        }
        meta={[formatDay(request.createdAt), formatTime(request.createdAt)]}
        actions={actions}
      />

      {/* On a phone the status goes first */}
      <div className="request-page flex items-start gap-5 max-lg:flex-col max-lg:items-stretch max-lg:gap-3.5">
        <Card title="Дані з форми" className="min-w-0 grow max-lg:order-2">
          <dl className="-mt-2.5 flex flex-col max-lg:mt-0 max-lg:gap-3.5">
            {formRows(request).map(({ label, value, copy, isStrong, isLong }) => (
              <div
                key={label}
                className="flex items-start py-3.5 last:pb-0.5 max-lg:items-center max-lg:justify-between max-lg:gap-3 max-lg:!p-0 lg:[&:not(:last-child)]:border-b lg:[&:not(:last-child)]:border-line"
              >
                <div className="flex min-w-0 lg:contents max-lg:flex-col max-lg:gap-[3px]">
                  <dt className="w-[190px] shrink-0 leading-[18px] text-ink-secondary max-lg:w-auto max-lg:text-12 max-lg:leading-[15px]">
                    {label}
                  </dt>
                  <dd
                    className={cn(
                      'min-w-0 [overflow-wrap:anywhere] max-lg:text-14 max-lg:leading-[17px]',
                      isLong ? 'whitespace-pre-line text-14 leading-[23px]' : 'font-medium leading-[18px]',
                      isStrong && 'lg:font-semibold',
                    )}
                  >
                    {value}
                  </dd>
                </div>
                {copy && <span className="flex lg:ml-3 lg:h-[18px] lg:items-center">{copy}</span>}
              </div>
            ))}
          </dl>
        </Card>
        <div className="flex w-[320px] shrink-0 flex-col gap-5 xl:w-[400px] max-lg:contents lg:[&_h2]:-mb-[3px]">
          <Card title="Статус заявки" className="max-lg:order-1 lg:[&_.field]:h-[38px]">
            <Select ariaLabel="Статус заявки" options={REQUEST_STATES} value={state} onChange={setState} />
          </Card>
          <CommentsCard
            comments={request.comments}
            note="Бачать тільки менеджери"
            onAdd={(text) =>
              setRequest((prev) => ({
                ...prev,
                comments: [
                  ...prev.comments,
                  { id: String(Date.now()), author: userName, text, at: toMoment(new Date()) },
                ],
              }))
            }
            className="max-lg:order-3"
          />
        </div>
      </div>

      <BottomBar>{actions}</BottomBar>
      <ConfirmModal
        isOpen={isRemoving}
        onClose={() => setIsRemoving(false)}
        onConfirm={() => {
          showToast('Заявку видалено');
          router.push('/requests');
        }}
        title="Видалити заявку?"
        text="Відновити її буде неможливо."
      />
    </>
  );
}
