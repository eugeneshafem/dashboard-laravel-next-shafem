import type { ComponentProps } from 'react';
import { Badge, TranslationBadges } from '@/components/ui/Badge';
import { DragHandle } from '@/components/ui/DragHandle';
import { EditLink } from '@/components/ui/EditLink';
import { IconButton } from '@/components/ui/IconButton';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { translatedCodes } from '@/lib/catalogOptions';
import { cn } from '@/lib/cn';
import type { PostTag } from '@/types/blog';

type TagRowProps = {
  tag: PostTag;
  onActive: (isActive: boolean) => void;
  onRemove: () => void;
  handleProps: ComponentProps<'button'>;
};

/** Tag in the list: one line on a computer, two on a phone. */
export function TagRow({ tag: { id, name, isActive, isDraft }, onActive, onRemove, handleProps }: TagRowProps) {
  return (
    <div className="tag-row grid items-center rounded-8 border border-line bg-surface-table lg:min-h-11 lg:grid-cols-[auto_1fr_auto_auto_auto] lg:py-[2.5px] lg:pl-3 lg:pr-[5px] max-lg:grid-cols-[auto_1fr_auto] max-lg:gap-y-1 max-lg:rounded-10 max-lg:bg-white max-lg:px-2.5 max-lg:pb-[11px] max-lg:pt-[9px]">
      <DragHandle name={name.uk} {...handleProps} className="mr-2.5" />
      <span className="flex min-w-0 flex-col items-start gap-0.5 max-lg:gap-1">
        <EditLink
          href={`/blog/tags/${id}`}
          className={cn(
            'truncate font-medium leading-[16px] max-lg:text-15 max-lg:font-semibold max-lg:leading-[18px]',
            !isActive && 'text-ink-secondary',
          )}
        >
          {name.uk}
        </EditLink>
        {isDraft && (
          <Badge tone="draft" className="max-lg:h-[23px] max-lg:text-12">
            Чернетка
          </Badge>
        )}
      </span>
      <span className="flex max-lg:order-1 max-lg:col-start-2">
        <TranslationBadges translated={translatedCodes(name)} />
      </span>
      <span className="flex justify-self-end lg:mx-2.5">
        <Toggle isOn={isActive} onChange={onActive} ariaLabel={`Показувати на сайті: ${name.uk}`} />
      </span>
      <span className="flex gap-1.5 max-lg:order-1 max-lg:gap-2.5">
        <IconButton
          icon="pencil"
          label={`Редагувати: ${name.uk}`}
          href={`/blog/tags/${id}`}
          className="lg:!size-[34px] max-lg:!size-10"
        />
        <IconButton
          icon="trash"
          tone="danger"
          label={`${TEXT.remove}: ${name.uk}`}
          onClick={onRemove}
          className="lg:!size-[34px] max-lg:!size-10"
        />
      </span>
    </div>
  );
}
