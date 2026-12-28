'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';
import { IconButton } from './IconButton';
import { PHOTO_TYPES, PhotoField } from './PhotoField';

type PhotoGalleryProps = { photos: string[]; alt: string; onChange: (photos: string[]) => void };

/** Several photos: the pressed one is shown big. The first photo is the main one. */
export function PhotoGallery({ photos, alt, onChange }: PhotoGalleryProps) {
  const input = useRef<HTMLInputElement>(null);
  const [current, setCurrent] = useState(0);
  const shown = photos[current] ?? photos[0];

  // BACKEND: upload the files and keep the returned addresses.
  const add = (files: File[]) =>
    onChange([
      ...photos,
      ...files.filter(({ type }) => PHOTO_TYPES.includes(type)).map((file) => URL.createObjectURL(file)),
    ]);

  if (!shown) return <PhotoField isTall onSelect={(file) => add([file])} onRemove={() => {}} />;

  return (
    <div
      className="photo-gallery flex flex-col gap-3.5"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        add([...event.dataTransfer.files]);
      }}
    >
      <div className="group/photo relative">
        <Image
          src={shown}
          alt={alt}
          width={716}
          height={520}
          unoptimized={shown.startsWith('blob:')}
          className="h-[260px] w-full rounded-10 object-cover max-lg:h-[236px] max-lg:rounded-8"
        />
        {/* Not in the design: without it a photo could not be deleted */}
        <IconButton
          icon="trash"
          tone="danger"
          label="Видалити фото"
          onClick={() => {
            onChange(photos.filter((photo) => photo !== shown));
            setCurrent(0);
          }}
          className="!absolute right-2 top-2 transition-opacity lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover/photo:opacity-100"
        />
      </div>
      <ul className="grid grid-cols-4 gap-2.5 max-lg:gap-2">
        {photos.map((photo, index) => (
          <li key={photo} className="flex">
            <button
              type="button"
              aria-label={`Фото ${index + 1}`}
              aria-pressed={photo === shown}
              onClick={() => setCurrent(index)}
              className="aspect-square w-full overflow-hidden rounded-8"
            >
              <Image
                src={photo}
                alt=""
                width={164}
                height={164}
                unoptimized={photo.startsWith('blob:')}
                className="size-full object-cover"
              />
            </button>
          </li>
        ))}
        <li className="flex">
          <button
            type="button"
            aria-label="Додати фото"
            onClick={() => input.current?.click()}
            className={cn(
              'fill flex aspect-square w-full items-center justify-center rounded-8 border border-dashed border-line-upload bg-surface [--fill:theme(colors.surface.hover)]',
            )}
          >
            <Icon name="plus" size={20} stroke={1.35} />
          </button>
        </li>
      </ul>
      <input
        ref={input}
        type="file"
        multiple
        accept={PHOTO_TYPES.join(',')}
        hidden
        onChange={(event) => {
          add([...(event.target.files ?? [])]);
          event.target.value = '';
        }}
      />
    </div>
  );
}
