'use client';

import { useState } from 'react';
import { Badge, Tag, TranslationBadges } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, DataRows, StatCard } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { DateField } from '@/components/ui/DateField';
import { TextArea, TextField } from '@/components/ui/Field';
import { PhotoField } from '@/components/ui/PhotoField';
import { RichEditor } from '@/components/ui/RichEditor';
import { Select } from '@/components/ui/Select';
import { SeoTagField, type SeoTag, type SeoValue } from '@/components/ui/SeoTagField';
import { TagTextField } from '@/components/ui/TagTextField';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { LanguageTabs, Switch } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { Toggle } from '@/components/ui/Toggle';
import { Tooltip } from '@/components/ui/Tooltip';
import { TEXT } from '@/config/texts';
import type { Language } from '@/types/language';

const TEXT_TAGS = [
  { key: 'h1', label: 'H1', source: 'поле «Назва»' },
  { key: 'site', label: 'Site name', source: 'вкладка «Контактна інформація»' },
];
const GROUPS = [
  { value: 'retail', label: 'Роздріб' },
  { value: 'wholesale', label: 'Опт' },
] as const;

const SEO_TAGS: SeoTag[] = [
  { key: 'h1', label: 'H1', source: 'поле «Назва»' },
  { key: 'site', label: 'Site name', source: 'назва із «Загальних налаштувань»' },
];

export function ControlsDemo() {
  const showToast = useToast();
  const [language, setLanguage] = useState<Language>('uk');
  const [group, setGroup] = useState<(typeof GROUPS)[number]['value']>('retail');
  const [isOn, setIsOn] = useState(true);
  const [isEndless, setIsEndless] = useState(false);
  const [date, setDate] = useState<string>();
  const [text, setText] = useState('<p>Опис товару</p>');
  const [seo, setSeo] = useState<SeoValue>({ tags: ['h1'], text: '' });
  const [template, setTemplate] = useState('{h1} купити в Україні {site}');
  const [photo, setPhoto] = useState<string>();

  return (
    <div className="max-midlg:flex-col flex items-start gap-5 max-lg:flex-col max-lg:items-stretch">
      <div className="flex min-w-0 grow flex-col gap-4 max-lg:w-full">
        <LanguageTabs value={language} onChange={setLanguage} translated={['uk', 'ru']} />
        <Card title="Кнопки">
          <div className="flex flex-wrap items-center gap-2">
            <Button icon="plus" onClick={() => showToast('Зміни збережено')}>
              Додати
            </Button>
            <Button variant="secondary">{TEXT.cancel}</Button>
            <Button
              variant="danger-outline"
              icon="trash"
              onClick={() => showToast('Не вдалося зберегти', { tone: 'error' })}
            >
              {TEXT.remove}
            </Button>
            <Button variant="danger" icon="trash">
              {TEXT.remove}
            </Button>
            <Button disabled>{TEXT.save}</Button>
            <Button loading loadingText={TEXT.saving}>
              {TEXT.save}
            </Button>
            <Button size="sm" variant="secondary">
              {TEXT.apply}
            </Button>
            <Tooltip text="Підказка">
              <Button variant="secondary">Підказка</Button>
            </Tooltip>
          </div>
        </Card>
        <Card title="Поля">
          <div className="grid grid-cols-2 gap-3.5 max-lg:grid-cols-1">
            <TextField label="Назва" defaultValue="Товар" />
            <TextField label="Телефон" error="Вкажіть телефон" placeholder="+380" />
            <TextField label="Ціна" unit="₴" defaultValue="1 200" />
            <TextField label="Недоступне" disabled defaultValue="Значення" />
            <Select label="Група" options={GROUPS} value={group} onChange={setGroup} />
            <DateField
              label="Діє до"
              value={date}
              onChange={setDate}
              disabled={isEndless}
              hint={
                <Checkbox checked={isEndless} onChange={() => setIsEndless(!isEndless)}>
                  Не встановлювати
                </Checkbox>
              }
            />
          </div>
          <TextArea label="Коментар" />
          <Switch label="Група" tabs={GROUPS} value={group} onChange={setGroup} className="w-[300px] max-w-full" />
          <Toggle label="Показувати на сайті" text="Видно всім покупцям" isOn={isOn} onChange={setIsOn} />
        </Card>
        <Card title="Редактор">
          <RichEditor label="Опис" value={text} onChange={setText} minHeight={200} />
        </Card>
        <TableSkeleton />
      </div>
      <div className="flex w-[400px] shrink-0 flex-col gap-4 max-lg:w-full">
        <Card title="Позначки">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="new">Нова</Badge>
            <Badge tone="progress">В роботі</Badge>
            <Badge tone="done">Виконана</Badge>
            <Badge tone="sent">Завершено</Badge>
            <Badge tone="partial">Частково</Badge>
            <Badge tone="failed">Помилка</Badge>
            <Badge tone="accent">Опт</Badge>
            <Badge tone="neutral">Роздріб</Badge>
            <Badge tone="draft">Чернетка</Badge>
            <Tag>Новини</Tag>
            <TranslationBadges translated={['UA', 'RU']} />
          </div>
        </Card>
        <Card title="Фото">
          <PhotoField
            src={photo}
            onSelect={(file) => setPhoto(URL.createObjectURL(file))}
            onRemove={() => setPhoto(undefined)}
          />
        </Card>
        <Card title="SEO">
          <SeoTagField label="Title" tags={SEO_TAGS} value={seo} onChange={setSeo} />
          <TagTextField label="Шаблон SEO" tags={TEXT_TAGS} value={template} onChange={setTemplate} />
        </Card>
        <Card title="Дані">
          <DataRows
            rows={[
              { label: 'Замовлень', value: 2 },
              { label: 'Група', value: 'Роздріб' },
            ]}
          />
        </Card>
        <StatCard label="Замовлень" value="14" note="за останні 30 днів" />
      </div>
    </div>
  );
}
