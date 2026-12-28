'use client';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable, TwoLines } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { MobileCard } from '@/components/ui/MobileCard';
import { useToast } from '@/components/ui/Toasts';
import { formatDay, formatMoment, formatTime } from '@/lib/dates';
import type { ExchangeRecord } from '@/types/exchange';
import type { Column } from '@/types/table';

const ACTIONS = { import: 'Імпорт', export: 'Експорт' };

/** Who loaded which file and when. */
export function ExchangeJournal({ records }: { records: ExchangeRecord[] }) {
  const showToast = useToast();

  const status = ({ isSuccess }: ExchangeRecord) => (
    <Badge tone={isSuccess ? 'accent' : 'error'} className="!h-5 max-lg:!h-[23px] max-lg:text-12.5">
      {isSuccess ? 'Успішно' : 'Помилка'}
    </Badge>
  );
  // STUB: only the message. BACKEND: a link to the stored file.
  const download = ({ file }: ExchangeRecord, className?: string) => (
    <Button
      variant="secondary"
      icon="download"
      aria-label={`Завантажити ${file}`}
      onClick={() => showToast('Файл Excel завантажено')}
      className={className}
    >
      Завантажити
    </Button>
  );

  const columns: Column<ExchangeRecord>[] = [
    {
      key: 'date',
      title: 'Дата',
      width: 202,
      className: '!pl-[21px]',
      cell: ({ date }) => <TwoLines title={formatDay(date)} note={formatTime(date)} />,
    },
    {
      key: 'file',
      title: 'Файл',
      width: 230,
      isFluid: true,
      cell: ({ file }) => <span className="font-medium">{file}</span>,
    },
    { key: 'action', title: 'Дія', width: 180, cell: ({ action }) => ACTIONS[action] },
    { key: 'user', title: 'Хто', width: 220, cell: ({ user }) => user },
    { key: 'status', title: 'Статус', width: 152, cell: status },
    {
      key: 'download',
      title: <span className="sr-only">Завантажити</span>,
      width: 192,
      pin: 'right',
      className: 'pr-5',
      cell: (record) => <div className="flex justify-end">{download(record)}</div>,
    },
  ];

  return (
    <DataTable
      label="Журнал"
      columns={columns}
      rows={records}
      rowId={({ id }) => id}
      rowName={({ file }) => file}
      rowHeight={58}
      empty={<EmptyState />}
      card={(record) => (
        <MobileCard
          title={record.file}
          status={status(record)}
          note={formatMoment(record.date, ', ')}
          rows={[
            { label: 'Дія', value: ACTIONS[record.action] },
            { label: 'Хто', value: record.user },
          ]}
          actions={download(record, 'grow')}
        />
      )}
    />
  );
}
