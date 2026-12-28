'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { FIELD_BOX, FIELD_TEXT } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { formatDay, formatMoment, formatTime } from '@/lib/dates';
import { isEmail } from '@/lib/validate';
import type { BatchReport } from '@/types/batches';
import type { Column } from '@/types/table';

type BatchReportsProps = {
  reports: BatchReport[];
  /** A report can be made only when the batch is finished. */
  isForming: boolean;
  onCreate: (email: string) => void;
  onRemove: (report: BatchReport) => void;
};

export function BatchReports({ reports, isForming, onCreate, onRemove }: BatchReportsProps) {
  const showToast = useToast();
  const [email, setEmail] = useState('manager@example.com');
  const [isInvalid, setIsInvalid] = useState(false);
  // STUB: the file will come from the server.
  const download = () => showToast('Файл готується до завантаження');

  const form = (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setIsInvalid(!isEmail(email));
        if (isEmail(email)) onCreate(email.trim());
      }}
      className="flex items-start gap-2 max-lg:flex-col max-lg:items-stretch max-lg:gap-3.5"
    >
      <div>
        <span className={cn(FIELD_BOX, 'lg:!h-[38px] lg:!w-[260px]')} data-invalid={isInvalid}>
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setIsInvalid(false);
            }}
            aria-label="E-mail для звіту"
            aria-invalid={isInvalid}
            className={FIELD_TEXT}
          />
        </span>
        {isInvalid && (
          <p role="alert" className="pt-1.5 text-12 font-medium leading-[15px] text-danger">
            Перевірте e-mail
          </p>
        )}
      </div>
      <Button type="submit" variant={isForming ? 'muted' : 'primary'} disabled={isForming}>
        Сформувати Excel
      </Button>
    </form>
  );

  const columns: Column<BatchReport>[] = [
    {
      key: 'file',
      title: 'Файл',
      width: 400,
      className: 'pl-5',
      cell: ({ file }) => <span className="font-medium">{file}</span>,
    },
    { key: 'state', title: 'Статус', width: 160, cell: () => <Badge tone="sent">Надіслано</Badge> },
    { key: 'email', title: 'E-mail', width: 270, cell: (report) => report.email },
    {
      key: 'at',
      title: 'Сформовано',
      width: 194,
      cell: ({ at }) => <TwoLines title={formatDay(at)} note={formatTime(at)} />,
    },
    {
      key: 'actions',
      title: <span className="sr-only">Дії</span>,
      width: 350,
      pin: 'right',
      className: 'pr-5',
      cell: (report) => (
        <div className="flex justify-end gap-2">
          <Button variant="secondary" icon="download" onClick={download}>
            Завантажити
          </Button>
          <Button variant="danger-outline" icon="trash" onClick={() => onRemove(report)}>
            {TEXT.remove}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Card isFlush title="Excel-звіти" aside={<div className="max-lg:hidden">{form}</div>}>
      <div className="px-4 pt-3.5 lg:hidden">{form}</div>
      {reports.length ? (
        <DataTable
          isFlush
          label="Excel-звіти"
          columns={columns}
          rows={reports}
          rowId={({ id }) => id}
          rowName={({ file }) => file}
          rowHeight={62}
          className="lg:mt-3.5"
          card={(report) => (
            <div className="flex flex-col gap-2.5 border-t border-line pt-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 text-14 font-medium leading-[17px] [overflow-wrap:anywhere]">{report.file}</p>
                <Badge tone="sent" className="!h-[23px] !text-12.5">
                  Надіслано
                </Badge>
              </div>
              <p className="text-13 leading-[16px] text-ink-medium">
                {report.email}, {formatMoment(report.at, ', ')}
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" icon="download" onClick={download} className="grow">
                  Завантажити
                </Button>
                <IconButton
                  icon="trash"
                  iconSize={18}
                  tone="danger"
                  label={`${TEXT.remove}: ${report.file}`}
                  onClick={() => onRemove(report)}
                />
              </div>
            </div>
          )}
        />
      ) : (
        <p className="border-line px-5 py-[18px] text-ink-secondary lg:mt-3.5 lg:border-t max-lg:px-4 max-lg:pb-4 max-lg:pt-3.5 max-lg:text-14">
          {isForming ? 'Звіт можна сформувати, коли пакет буде завершено.' : 'Звітів ще немає.'}
        </p>
      )}
    </Card>
  );
}
