'use client';

import { useState } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { TEXT } from '@/config/texts';
import { parentOptions } from '@/lib/categoryTree';
import type { Category } from '@/types/catalog';
import { SmallPhotoField, type PickedPhoto } from './SmallPhotoField';

export type NewCategory = { name: string; parentId?: string; photo?: string };

type AddCategoryProps = {
  categories: Category[];
  onAdd: (category: NewCategory) => void;
  /** Bottom panel of a phone. */
  isSheetOpen: boolean;
  onSheetClose: () => void;
};

/** «Додати категорію»: a card on a computer, a bottom panel on a phone. */
export function AddCategory({ categories, onAdd, isSheetOpen, onSheetClose }: AddCategoryProps) {
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [photo, setPhoto] = useState<PickedPhoto>();
  const [error, setError] = useState<string>();

  function add() {
    if (!name.trim()) return setError('Вкажіть назву категорії');
    onAdd({ name: name.trim(), parentId: parentId || undefined, photo: photo?.src });
    setName('');
    setParentId('');
    setPhoto(undefined);
    onSheetClose();
  }

  const fields = (
    <>
      <TextField
        label="Назва"
        placeholder="Наприклад, Кутові"
        value={name}
        error={error}
        onChange={(event) => {
          setName(event.target.value);
          setError(undefined);
        }}
      />
      <Select
        label="Батьківська категорія"
        options={parentOptions(categories)}
        value={parentId}
        onChange={setParentId}
      />
      <SmallPhotoField photo={photo} onChange={setPhoto} />
    </>
  );

  return (
    <>
      <Card isTight title="Додати категорію" className="shrink-0 self-start lg:w-[300px] xxl:w-[360px] max-lg:hidden">
        <form
          noValidate
          className="flex flex-col gap-3.5"
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
        >
          {fields}
          <Button type="submit" icon="plus">
            Додати категорію
          </Button>
        </form>
      </Card>
      <BottomSheet
        isOpen={isSheetOpen}
        onClose={onSheetClose}
        title="Додати категорію"
        actions={
          <>
            <Button variant="secondary" onClick={onSheetClose}>
              {TEXT.cancel}
            </Button>
            <Button onClick={add}>Додати</Button>
          </>
        }
      >
        {fields}
      </BottomSheet>
    </>
  );
}
