'use client';

import Image from 'next/image';
import { Icon } from '@/components/icons/Icon';
import { Button } from './Button';
import { FilePicker } from './FilePicker';
import { IconButton } from './IconButton';
import { PHOTO_TYPES, PhotoField } from './PhotoField';
import { UploadButtons } from './UploadButtons';

type PhotoTilesProps = { photos: string[]; onChange: (photos: string[]) => void };

/** Several equal photos, each is replaced and deleted by its own buttons. On a phone they stand one under another. */
export function PhotoTiles({ photos, onChange }: PhotoTilesProps) {
  // BACKEND: upload the files and keep the returned addresses.
  const add = (files: File[]) => onChange([...photos, ...files.map((file) => URL.createObjectURL(file))]);

  if (!photos.length) {
    return (
      <PhotoField
        onSelect={(file) => add([file])}
        onRemove={() => {}}
        className="lg:max-w-[300px] max-lg:[&>button]:h-[150px]"
      />
    );
  }

  return (
    <FilePicker isMultiple types={PHOTO_TYPES} onPick={add}>
      {(openAdd) => (
        <ul className="photo-tiles flex flex-wrap gap-2.5 max-lg:flex-col max-lg:gap-3.5">
          {photos.map((photo, index) => {
            const what = `фото ${index + 1}`;
            const replace = (file: File) => onChange(photos.with(index, URL.createObjectURL(file)));
            const remove = () => onChange(photos.toSpliced(index, 1));
            return (
              <li key={photo} className="flex flex-col gap-1.5 lg:w-[120px] max-lg:gap-2">
                <Image
                  src={photo}
                  alt={`Фото ${index + 1}`}
                  width={324}
                  height={200}
                  unoptimized={photo.startsWith('blob:')}
                  className="h-[90px] w-full rounded-8 object-cover max-lg:h-[200px]"
                />
                <UploadButtons types={PHOTO_TYPES} what={what} onReplace={replace} onRemove={remove} />
                <div className="flex gap-2 lg:hidden">
                  <FilePicker types={PHOTO_TYPES} onPick={([file]) => replace(file)}>
                    {(open) => (
                      <Button variant="secondary" icon="upload" onClick={open} className="grow">
                        Замінити
                      </Button>
                    )}
                  </FilePicker>
                  <IconButton icon="trash" iconSize={18} tone="danger" label={`Видалити ${what}`} onClick={remove} />
                </div>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-label="Додати фото"
              onClick={openAdd}
              className="fill flex h-[90px] w-[120px] items-center justify-center rounded-8 border border-line-check bg-white [--fill:theme(colors.surface.hover)] max-lg:hidden"
            >
              <Icon name="plus" size={20} stroke={1.35} />
            </button>
            {/* Not in the design: without it a phone could not add one more photo */}
            <Button variant="secondary" icon="plus" onClick={openAdd} className="w-full lg:hidden">
              Додати фото
            </Button>
          </li>
        </ul>
      )}
    </FilePicker>
  );
}
