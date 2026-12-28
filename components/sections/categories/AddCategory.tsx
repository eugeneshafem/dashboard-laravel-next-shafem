'use client';

import { useState } from 'react';
import { AddPanel } from '@/components/ui/AddPanel';
import { TextField } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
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

  return (
    <AddPanel title="Додати категорію" onSubmit={add} isSheetOpen={isSheetOpen} onSheetClose={onSheetClose}>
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
    </AddPanel>
  );
}
