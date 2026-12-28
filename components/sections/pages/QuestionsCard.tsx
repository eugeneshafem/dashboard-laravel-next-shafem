'use client';

import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { RichEditor } from '@/components/ui/RichEditor';
import { SortableBlocks } from '@/components/ui/SortableBlocks';
import { patchItem } from '@/lib/list';
import { newQuestion } from '@/lib/pageForm';
import type { BlockProps, PageForm, Question } from '@/types/pages';
import { BlockTitle } from './BlockTitle';

type QuestionsCardProps = BlockProps<PageForm['faq']> & { className?: string };

export function QuestionsCard({ value, onChange, language, className }: QuestionsCardProps) {
  const { items } = value;
  const setItems = (next: Question[]) => onChange({ ...value, items: next });
  return (
    <Card isTight title="Питання та відповіді" className={className}>
      <BlockTitle value={value.title} onChange={(title) => onChange({ ...value, title })} language={language} />
      <SortableBlocks
        items={items}
        onChange={setItems}
        title={({ question }) => question[language] || 'Нове питання'}
        addLabel="Додати питання"
        create={newQuestion}
      >
        {({ id, question, answer }) => (
          <>
            <TextField
              label="Питання"
              placeholder="Введіть питання"
              value={question[language]}
              onChange={(event) =>
                setItems(patchItem(items, id, { question: { ...question, [language]: event.target.value } }))
              }
            />
            <RichEditor
              label="Відповідь"
              placeholder="Введіть відповідь"
              value={answer[language]}
              onChange={(html) => setItems(patchItem(items, id, { answer: { ...answer, [language]: html } }))}
              minHeight={220}
              mobileMinHeight={300}
            />
          </>
        )}
      </SortableBlocks>
    </Card>
  );
}
