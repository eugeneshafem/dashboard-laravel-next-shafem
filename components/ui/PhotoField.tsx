'use client';

import Image from 'next/image';
import { useRef, type ComponentProps, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';
import { Button } from './Button';

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

type PhotoFieldProps = {
  /** Address of the current photo. */
  src?: string;
  alt?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
  /** Instead of the photo: the logo of a brand. */
  preview?: ReactNode;
  /** «Додати фото», «Додати логотип» */
  what?: string;
  removeLabel?: string;
  /** Higher photo and empty field: the main photo of a product. */
  isTall?: boolean;
  className?: string;
};

/** Photo of a product, category or article: upload by click or by dragging, replace, delete. */
export function PhotoField({
  src,
  alt = '',
  onSelect,
  onRemove,
  preview,
  what = 'фото',
  removeLabel = 'Видалити фото',
  isTall,
  className,
}: PhotoFieldProps) {
  const input = useRef<HTMLInputElement>(null);

  function accept(files: FileList | null) {
    const file = files?.[0];
    if (file && PHOTO_TYPES.includes(file.type)) onSelect(file);
  }

  const dropZone: ComponentProps<'div'> = {
    onDragOver: (event) => event.preventDefault(),
    onDrop: (event) => {
      event.preventDefault();
      accept(event.dataTransfer.files);
    },
  };

  return (
    <div className={cn('photo-field', className)} {...dropZone}>
      <input
        ref={input}
        type="file"
        accept={PHOTO_TYPES.join(',')}
        hidden
        onChange={(event) => {
          accept(event.target.files);
          event.target.value = '';
        }}
      />
      {src || preview ? (
        <div className="flex flex-col gap-3.5">
          {preview ?? (
            <Image
              src={src!}
              alt={alt}
              width={480}
              height={220}
              unoptimized={src!.startsWith('blob:')}
              className={cn(
                'w-full rounded-10 object-cover lg:max-w-[480px]',
                isTall ? 'h-[260px] max-lg:h-[236px]' : 'h-[220px]',
              )}
            />
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              icon="upload"
              onClick={() => input.current?.click()}
              className="max-lg:grow max-lg:[&_svg]:hidden"
            >
              Замінити
            </Button>
            <Button
              variant="danger-outline"
              icon="trash"
              aria-label={`Видалити ${what}`}
              onClick={onRemove}
              className="max-lg:w-11 max-lg:!border-line-field max-lg:!px-0"
            >
              <span className="max-lg:hidden">{removeLabel}</span>
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className={cn(
            isTall ? 'h-[220px] rounded-10' : 'h-[198px] rounded-8',
            'fill flex w-full flex-col items-center justify-center gap-1.5 border border-dashed border-line-upload bg-surface [--fill:theme(colors.surface.hover)]',
          )}
        >
          <Icon name="uploadPhoto" />
          <span className="text-13 font-semibold leading-[16px]">Додати {what}</span>
          <span className="text-12 leading-[15px] text-ink-secondary">JPG, PNG, WebP</span>
        </button>
      )}
    </div>
  );
}
