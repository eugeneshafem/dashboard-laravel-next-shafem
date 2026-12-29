'use client';

import { useState, type ComponentProps } from 'react';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { isYouTube, parseYouTube, VIDEO_TYPES } from '@/lib/editorMedia';
import { isSafeUrl } from '@/lib/sanitize';
import { Button } from '../Button';
import { TextField } from '../Field';
import { FilePicker } from '../FilePicker';
import { PANEL } from '../OptionList';
import { PHOTO_TYPES } from '../PhotoField';
import { Popover } from '../Popover';

export type UrlKind = 'link' | 'image' | 'video' | 'media';

const KINDS: Record<UrlKind, { types: string[]; button?: string; formats?: string; label: string }> = {
  link: { types: [], label: 'URL' },
  image: {
    types: PHOTO_TYPES,
    button: 'Завантажити фото',
    formats: 'JPG, PNG, WebP. Можна кілька',
    label: 'Або посилання на фото',
  },
  video: {
    types: VIDEO_TYPES,
    button: 'Завантажити відео',
    formats: 'MP4, MOV, WebM',
    label: 'Або посилання на YouTube чи відео',
  },
  media: {
    types: [...PHOTO_TYPES, ...VIDEO_TYPES],
    button: 'Завантажити фото або відео',
    formats: 'JPG, PNG, WebP, MP4, MOV, WebM',
    label: 'Або посилання на фото, відео, YouTube',
  },
};

type UrlPopoverProps = {
  kind: UrlKind;
  label: string;
  onInsert: (url: string) => void;
  onFiles: (files: File[]) => void;
  trigger: ComponentProps<typeof Popover>['trigger'];
};

/** CLIENT: a photo or a video is loaded from the computer or the phone, or comes by an address. A link has only the address. */
export function UrlPopover({ kind, label, onInsert, onFiles, trigger }: UrlPopoverProps) {
  const [url, setUrl] = useState('');
  const { types, button, formats, label: fieldLabel } = KINDS[kind];
  const isBroken = kind !== 'link' && isYouTube(url) && !parseYouTube(url);
  return (
    <Popover kind="dialog" label={label} trigger={trigger}>
      {(close) => (
        <div className={cn(PANEL, 'flex w-[300px] flex-col gap-2.5 p-3.5')}>
          {button && (
            <FilePicker
              isMultiple
              types={types}
              onPick={(files) => {
                close();
                onFiles(files);
              }}
            >
              {(open) => (
                <div className="flex flex-col gap-1.5">
                  <Button variant="secondary" icon="upload" onClick={open}>
                    {button}
                  </Button>
                  <span className="text-center text-12 leading-[15px] text-ink-secondary">{formats}</span>
                </div>
              )}
            </FilePicker>
          )}
          <TextField
            label={fieldLabel}
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://"
            error={isBroken ? 'Це посилання не веде на відео YouTube' : undefined}
          />
          <Button
            disabled={!isSafeUrl(url) || isBroken}
            onClick={() => {
              close();
              onInsert(url.trim());
              setUrl('');
            }}
          >
            {TEXT.apply}
          </Button>
        </div>
      )}
    </Popover>
  );
}
