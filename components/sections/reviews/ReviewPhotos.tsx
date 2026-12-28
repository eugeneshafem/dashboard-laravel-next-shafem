'use client';

import { useRef } from 'react';
import { Icon } from '@/components/icons/Icon';
import { PHOTO_TYPES } from '@/components/ui/PhotoField';
import { ProductPhoto } from '@/components/ui/ProductPhoto';

type ReviewPhotosProps = {
  photos: string[];
  onChange: (photos: string[]) => void;
  /** Box icon when the customer sent no photos. */
  hasStub: boolean;
};

const TILE = '!size-[88px] !rounded-8 max-lg:!size-[72px]';

/** Photos of a review in one row with the button that adds more. */
export function ReviewPhotos({ photos, onChange, hasStub }: ReviewPhotosProps) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className="review-photos flex flex-col gap-2">
      <p className="text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">Фото</p>
      <ul className="flex flex-wrap gap-2.5 max-lg:gap-2">
        {photos.map((photo, index) => (
          <li key={photo} className="group/photo relative">
            <ProductPhoto photo={photo} size={88} className={TILE} />
            {/* Not in the design: without it a photo could not be deleted */}
            <button
              type="button"
              aria-label={`Видалити фото ${index + 1}`}
              onClick={() => onChange(photos.filter((item) => item !== photo))}
              className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-6 border border-line-field bg-white text-danger transition-opacity before:absolute before:-inset-1.5 lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover/photo:opacity-100"
            >
              <Icon name="close" size={12} />
            </button>
          </li>
        ))}
        {!photos.length && hasStub && (
          <li>
            <ProductPhoto size={88} className={TILE} />
          </li>
        )}
        <li>
          <button
            type="button"
            aria-label="Додати фото"
            onClick={() => input.current?.click()}
            className="fill flex size-[88px] items-center justify-center rounded-8 border border-dashed border-line-check bg-surface-table text-ink-medium [--fill:theme(colors.surface.hover)] max-lg:size-[72px] max-lg:bg-white max-lg:text-ink"
          >
            <Icon name="plus" size={18} className="max-lg:hidden" />
            <Icon name="uploadPhoto" size={18} className="lg:hidden" />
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
          // BACKEND: upload the files and keep the returned addresses.
          const files = [...(event.target.files ?? [])].filter(({ type }) => PHOTO_TYPES.includes(type));
          onChange([...photos, ...files.map((file) => URL.createObjectURL(file))]);
          event.target.value = '';
        }}
      />
    </div>
  );
}
