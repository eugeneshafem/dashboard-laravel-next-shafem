'use client';

import Image from 'next/image';
import { useRef, type ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { PHOTO_TYPES } from '@/components/ui/PhotoField';

export type PickedPhoto = { src: string; name: string; size: number };

type SmallPhotoFieldProps = { photo?: PickedPhoto; onChange: (photo?: PickedPhoto) => void };

/** Photo in the quick form: one line instead of a big picture. */
export function SmallPhotoField({ photo, onChange }: SmallPhotoFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const open = () => input.current?.click();

  function accept(files: FileList | null) {
    const file = files?.[0];
    if (file && PHOTO_TYPES.includes(file.type))
      onChange({ src: URL.createObjectURL(file), name: file.name, size: file.size });
  }

  const picture = (size: string): ReactNode =>
    photo && (
      <Image src={photo.src} alt="" width={64} height={64} unoptimized className={`${size} rounded-6 object-cover`} />
    );

  return (
    <div
      className="small-photo flex flex-col gap-1.5"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        accept(event.dataTransfer.files);
      }}
    >
      <span className="text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">Фото</span>
      {photo ? (
        <>
          <div className="flex h-[66px] items-center gap-3 rounded-8 border border-line-field bg-white px-2 max-lg:hidden">
            {picture('size-12')}
            <span className="flex min-w-0 grow flex-col gap-0.5">
              <span className="truncate font-medium leading-[16px]">{photo.name}</span>
              <span className="text-11.5 leading-[14px] text-ink-secondary">
                {`${Math.max(1, Math.round(photo.size / 1024))} КБ`}
              </span>
            </span>
            <button
              type="button"
              aria-label="Видалити фото"
              onClick={() => onChange()}
              className="flex size-9 shrink-0 items-center justify-center rounded-6 text-ink-medium transition-colors hover:text-ink"
            >
              <Icon name="close" size={16} stroke={1.35} />
            </button>
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            {picture('size-16')}
            <Button variant="secondary" onClick={open}>
              Замінити
            </Button>
            <IconButton icon="trash" tone="danger" label="Видалити фото" onClick={() => onChange()} />
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={open}
          className="fill flex h-16 w-full items-center justify-center gap-2.5 rounded-8 border border-dashed border-line-upload bg-surface text-13 font-medium [--fill:theme(colors.surface.hover)] max-lg:text-14"
        >
          <Icon name="uploadPhoto" size={16} />
          Додати фото
        </button>
      )}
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
    </div>
  );
}
