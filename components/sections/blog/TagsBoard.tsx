'use client';

import { useState } from 'react';
import { AddPanel } from '@/components/ui/AddPanel';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { TextField } from '@/components/ui/Field';
import { IconButton } from '@/components/ui/IconButton';
import { PageHead } from '@/components/ui/PageHead';
import { UrlTabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toasts';
import { useDragSort } from '@/hooks/useDragSort';
import { useUrlState } from '@/hooks/useUrlState';
import { removeTagText } from '@/lib/blogForm';
import { IN_STATE, stateTabs } from '@/lib/catalogRecord';
import { moveTo, patchItem } from '@/lib/list';
import { pageCrumbs } from '@/lib/menu';
import type { PostTag } from '@/types/blog';
import { TagRow } from './TagRow';

type TagsBoardProps = { initialTags: PostTag[]; counts: Record<string, number> };

/** Tags of the articles and the form that adds one. */
export function TagsBoard({ initialTags, counts }: TagsBoardProps) {
  const showToast = useToast();
  const { params } = useUrlState();
  // STUB: changes live until the page is reloaded. BACKEND: send them and the order to the API.
  const [tags, setTags] = useState(initialTags);
  const [removing, setRemoving] = useState<PostTag>();
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const sort = useDragSort((id, overId) => setTags((prev) => moveTo(prev, id, overId)));

  const inTab = IN_STATE[params.get('status') ?? ''];
  const rows = inTab ? tags.filter(inTab) : tags;

  function add() {
    const uk = name.trim();
    if (!uk) return setError('Вкажіть назву тегу');
    if (tags.some((tag) => tag.name.uk.toLowerCase() === uk.toLowerCase())) return setError('Такий тег уже є');
    setTags([...tags, { id: `new-${Date.now()}`, name: { uk }, isActive: true, isDraft: false }]);
    showToast(`Тег «${uk}» додано`);
    setName('');
    setIsAdding(false);
  }

  function remove() {
    if (!removing) return;
    setTags(tags.filter(({ id }) => id !== removing.id));
    showToast(`Тег «${removing.name.uk}» видалено`);
    setRemoving(undefined);
  }

  const addButton = (
    <IconButton
      icon="plus"
      iconSize={20}
      label="Додати тег"
      onClick={() => setIsAdding(true)}
      className="!border-0 !bg-accent !text-white lg:hidden"
    />
  );

  return (
    <>
      <div className="relative">
        <PageHead
          isTight
          hasMobileText
          crumbs={pageCrumbs('/blog/tags')}
          title="Теги"
          className="max-lg:[&_h1]:leading-[44px]"
          text={
            <>
              <span className="max-lg:hidden">Перетягніть тег, щоб змінити порядок.</span>
              <span className="lg:hidden">Утримуйте й перетягніть тег, щоб змінити порядок.</span>
            </>
          }
        />
        <div className="absolute right-0 top-0 lg:hidden">{addButton}</div>
      </div>
      <div className="tags-board flex items-start gap-5 max-lg:-mt-[5px]">
        <AddPanel title="Додати тег" onSubmit={add} isSheetOpen={isAdding} onSheetClose={() => setIsAdding(false)}>
          <TextField
            label="Назва"
            placeholder="Наприклад, Монтаж"
            value={name}
            error={error}
            onChange={(event) => {
              setName(event.target.value);
              setError(undefined);
            }}
          />
        </AddPanel>
        <section aria-label="Усі теги" className="flex min-w-0 grow flex-col">
          <h2 className="mb-3 mt-[3px] text-15 font-semibold leading-[19px] max-lg:hidden">Усі теги</h2>
          <div className="mb-3.5 max-lg:mb-2.5">
            <UrlTabs param="status" tabs={stateTabs(tags)} label="Стан тегів" />
          </div>
          {rows.length ? (
            <ul data-sort-list="" className="flex flex-col gap-[5px] max-lg:gap-2.5">
              {rows.map((tag) => (
                <li key={tag.id} {...sort.rowProps(tag.id)}>
                  <TagRow
                    tag={tag}
                    onActive={(isActive) =>
                      setTags(patchItem(tags, tag.id, { isActive, isDraft: isActive ? false : tag.isDraft }))
                    }
                    onRemove={() => setRemoving(tag)}
                    handleProps={sort.handleProps(tag.id)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState />
          )}
        </section>
      </div>
      <ConfirmModal
        isOpen={Boolean(removing)}
        onClose={() => setRemoving(undefined)}
        onConfirm={remove}
        title={`Видалити тег «${removing?.name.uk ?? ''}»?`}
        text={removing && removeTagText(counts[removing.id] ?? 0)}
      />
    </>
  );
}
