'use client';

import Image from 'next/image';
import { Icon } from '@/components/icons/Icon';
import { useDragSort } from '@/hooks/useDragSort';
import { moveTo } from '@/lib/list';
import { FilePicker } from './FilePicker';
import { PHOTO_TYPES } from './PhotoField';

type PhotoGalleryProps = { photos: string[]; onChange: (photos: string[]) => void };

/**
 * CLIENT: more photos of a product, without the main one. They are added, deleted and moved by dragging.
 * With a mouse the whole photo is dragged, on a phone the button with dots: a swipe over a photo scrolls the page.
 */
export function PhotoGallery({ photos, onChange }: PhotoGalleryProps) {
  const sort = useDragSort(
    (id, overId) =>
      onChange(
        moveTo(
          photos.map((photo) => ({ id: photo })),
          id,
          overId,
        ).map((item) => item.id),
      ),
    { isGrid: true },
  );
  // BACKEND: upload the files and keep the returned addresses. The order of the list is the order on the site.
  const add = (files: File[]) =>
    onChange([
      ...photos,
      ...files.filter(({ type }) => PHOTO_TYPES.includes(type)).map((file) => URL.createObjectURL(file)),
    ]);

  return (
    <FilePicker isMultiple types={PHOTO_TYPES} onPick={add}>
      {(open) => (
        <ul
          data-sort-list
          className="photo-gallery grid grid-cols-4 gap-2.5 max-lg:grid-cols-[repeat(auto-fill,minmax(92px,1fr))]"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            add([...event.dataTransfer.files]);
          }}
        >
          {photos.map((photo, index) => (
            <li key={photo} {...sort.rowProps(photo)} className="group/photo relative aspect-square">
              <Image
                src={photo}
                alt=""
                width={164}
                height={164}
                unoptimized={photo.startsWith('blob:')}
                className="size-full rounded-8 object-cover"
              />
              <button
                type="button"
                aria-label={`Змінити порядок: додаткове фото ${index + 1}. Стрілки вліво та вправо`}
                title="Перетягніть, щоб змінити порядок"
                {...sort.handleProps(photo)}
                className="photo-gallery__handle absolute left-1 top-1 flex size-7 cursor-grab touch-none items-center justify-center rounded-6 text-ink-secondary active:cursor-grabbing lg:inset-0 lg:size-full lg:rounded-8 max-lg:bg-white max-lg:shadow-pop"
              >
                <Icon name="drag" className="lg:hidden" />
              </button>
              <button
                type="button"
                aria-label={`Видалити додаткове фото ${index + 1}`}
                title="Видалити"
                onClick={() => onChange(photos.filter((other) => other !== photo))}
                className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-6 bg-white text-danger shadow-pop transition-opacity lg:[@media(hover:hover)]:opacity-0 lg:[@media(hover:hover)]:focus-visible:opacity-100 lg:[@media(hover:hover)]:group-hover/photo:opacity-100"
              >
                <Icon name="trash" size={14} stroke={1.35} />
              </button>
            </li>
          ))}
          <li className="flex">
            <button
              type="button"
              aria-label="Додати додаткові фото"
              title="Додати фото"
              onClick={open}
              className="fill flex aspect-square w-full items-center justify-center rounded-8 border border-dashed border-line-upload bg-surface [--fill:theme(colors.surface.hover)]"
            >
              <Icon name="plus" size={20} stroke={1.35} />
            </button>
          </li>
        </ul>
      )}
    </FilePicker>
  );
}
