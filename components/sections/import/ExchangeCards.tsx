'use client';

import { useRef, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toasts';

const EXCEL = '.xlsx';
const RULES = [
  'Імпорт оновлює лише колонки «Ціна», «Ціна зі знижкою» та «Наявність».',
  'Товар шукаємо за ID, а якщо ID порожній, за кодом. Нові товари не створюються.',
  'Наявність: число або «Є в наявності» / «Немає в наявності».',
  'Порожня ціна залишає поточну. Порожня ціна зі знижкою прибирає знижку.',
];

/** Download of all products and upload of the file with prices and stock. */
export function ExchangeCards() {
  const showToast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();

  function choose(next?: File) {
    if (!next) return;
    if (next.name.toLowerCase().endsWith(EXCEL)) setFile(next);
    else showToast('Виберіть файл Excel', { tone: 'error', note: `Потрібен файл у форматі ${EXCEL}` });
  }

  // STUB: the file is not read, the answer is from the design. An empty file shows the error.
  // BACKEND: send the file, show the number of updated products or the error from the server.
  function upload() {
    if (!file) return;
    if (!file.size) {
      showToast('Імпорт не виконано', { tone: 'error', note: 'У файлі немає колонки «Ціна»' });
      return;
    }
    showToast('Імпорт виконано', { note: 'Оновлено товарів: 182' });
    setFile(undefined);
  }

  return (
    <div className="exchange-cards flex flex-col gap-3.5 lg:max-w-[956px] lg:gap-5">
      <Card isTight title="Експорт">
        <p className="leading-[16px] text-ink-medium max-lg:text-14 max-lg:leading-[17px] max-lg:text-ink-secondary">
          Файл Excel з усіма товарами.
        </p>
        {/* STUB: only the message. BACKEND: a link to the file made by the server. */}
        <Button icon="download" onClick={() => showToast('Файл Excel завантажено')} className="lg:self-start">
          Завантажити Excel
        </Button>
      </Card>
      <Card isTight title="Імпорт">
        <ul className="flex flex-col gap-2.5 max-lg:gap-3.5">
          {RULES.map((rule) => (
            <li
              key={rule}
              className="relative pl-4 leading-[16px] before:absolute before:left-0 before:top-[5px] before:size-1.5 before:rounded-full before:bg-accent max-lg:text-14 max-lg:leading-[17px]"
            >
              {rule}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <input
            ref={input}
            type="file"
            accept={EXCEL}
            hidden
            onChange={(event) => {
              choose(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <Button variant="secondary" onClick={() => input.current?.click()} className="shrink-0">
            <Icon name="upload" size={16} className="max-lg:hidden" />
            <Icon name="file" size={17} className="lg:hidden" />
            Вибрати файл
          </Button>
          {file ? (
            <span className="flex min-w-0 items-center gap-3 font-medium max-lg:gap-2 max-lg:text-13.5 max-lg:font-normal">
              <Icon name="file" className="text-accent-text max-lg:hidden" />
              <span className="min-w-0 truncate">{file.name}</span>
              <button
                type="button"
                aria-label="Прибрати файл"
                onClick={() => setFile(undefined)}
                className="relative shrink-0 text-ink-secondary transition-colors before:absolute before:-inset-3 hover:text-ink"
              >
                <Icon name="close" size={15} />
              </button>
            </span>
          ) : (
            <span className="text-ink-secondary max-lg:text-13.5">Файл не вибрано</span>
          )}
        </div>
        <Button variant={file ? 'primary' : 'muted'} disabled={!file} onClick={upload} className="lg:self-start">
          Імпортувати
        </Button>
      </Card>
    </div>
  );
}
