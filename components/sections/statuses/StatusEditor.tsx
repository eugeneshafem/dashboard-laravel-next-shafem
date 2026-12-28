'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { ColorField } from '@/components/ui/ColorField';
import { EditHead } from '@/components/ui/EditHead';
import { TextField } from '@/components/ui/Field';
import { LanguageTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { pageCrumbs } from '@/lib/menu';
import type { Language } from '@/types/language';
import type { Status } from '@/types/statuses';
import { DeleteStatus } from './DeleteStatus';

const LIST = '/orders/statuses';

type StatusEditorProps = {
  initialStatus: Status;
  /** All statuses of the same kind: one of them replaces the deleted one. */
  statuses: Status[];
  isNew?: boolean;
};

export function StatusEditor({ initialStatus, statuses, isNew }: StatusEditorProps) {
  const router = useRouter();
  const showToast = useToast();
  const [status, setStatus] = useState(initialStatus);
  const [language, setLanguage] = useState<Language>('uk');
  const [error, setError] = useState<string>();
  const [isRemoving, setIsRemoving] = useState(false);
  const change = (values: Partial<Status>) => setStatus((prev) => ({ ...prev, ...values }));
  const listHref = status.kind === 'order' ? LIST : `${LIST}?kind=${status.kind}`;

  // STUB: nothing is stored yet. BACKEND: create or update the status, then open the list.
  function save() {
    if (!status.name.uk.trim()) {
      setLanguage('uk');
      setError('Вкажіть назву статусу');
      return;
    }
    showToast(isNew ? 'Статус додано' : 'Зміни збережено');
    if (isNew) router.push(listHref);
  }

  const removeButton = !isNew && !status.isLocked && (
    <Button variant="danger" icon="trash" onClick={() => setIsRemoving(true)}>
      {TEXT.remove}
    </Button>
  );

  return (
    <>
      <EditHead
        crumbs={pageCrumbs(LIST, isNew ? 'Новий статус' : initialStatus.name.uk)}
        back={{ title: 'Статуси', href: listHref }}
        actions={
          <>
            {removeButton}
            <Button onClick={save}>{TEXT.save}</Button>
          </>
        }
      />
      <LanguageTabs value={language} onChange={setLanguage} />
      <div className="status-editor flex max-w-[760px] flex-col gap-[18px] max-lg:max-w-none max-lg:gap-3.5">
        <Card title="Назва статусу">
          <TextField
            aria-label="Назва статусу"
            placeholder="Наприклад, Пакується"
            value={status.name[language]}
            error={language === 'uk' ? error : undefined}
            onChange={(event) => {
              change({ name: { ...status.name, [language]: event.target.value } });
              setError(undefined);
            }}
          />
        </Card>
        <Card title="Кольори">
          <div className="grid grid-cols-2 gap-3.5 max-lg:gap-3">
            <ColorField
              label="Колір фону"
              value={status.background}
              onChange={(background) => change({ background })}
            />
            <ColorField label="Колір тексту" value={status.color} onChange={(color) => change({ color })} />
          </div>
        </Card>
        <Card title="Сповіщення">
          <Checkbox
            checked={status.sendsEmail}
            onChange={(event) => change({ sendsEmail: event.target.checked })}
            className="gap-2.5 max-lg:!items-start"
          >
            <span className="text-13 text-ink max-lg:text-14 max-lg:leading-[17px]">
              Надсилати покупцю e-mail, коли замовлення отримує цей статус
            </span>
          </Checkbox>
        </Card>
      </div>
      <BottomBar>
        <div className="flex grow gap-2.5 [&>*]:flex-1">
          {isNew ? (
            <Button variant="secondary" href={listHref}>
              {TEXT.cancel}
            </Button>
          ) : (
            removeButton
          )}
          <Button onClick={save}>{TEXT.save}</Button>
        </div>
      </BottomBar>
      <DeleteStatus
        removing={isRemoving ? [initialStatus] : []}
        statuses={statuses.filter(({ id }) => id !== initialStatus.id)}
        onClose={() => setIsRemoving(false)}
        onConfirm={() => {
          showToast('Статус видалено');
          router.push(listHref);
        }}
      />
    </>
  );
}
