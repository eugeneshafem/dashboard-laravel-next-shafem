import type { ComponentProps } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Badge, TranslationBadges } from '@/components/ui/Badge';
import { DragHandle } from '@/components/ui/DragHandle';
import { EditLink } from '@/components/ui/EditLink';
import { IconButton } from '@/components/ui/IconButton';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { Toggle } from '@/components/ui/Toggle';
import { TEXT } from '@/config/texts';
import { translatedCodes } from '@/lib/catalogOptions';
import { cn } from '@/lib/cn';
import type { Category } from '@/types/catalog';

type CategoryRowProps = {
  category: Category;
  isTop: boolean;
  hasChildren: boolean;
  isClosed: boolean;
  onFold: () => void;
  onActive: (isActive: boolean) => void;
  onRemove: () => void;
  /** Without it the row cannot be moved: the list is filtered. */
  handleProps?: ComponentProps<'button'>;
  /** The row is in the air, under the cursor. */
  isLifted?: boolean;
};

/** Category in the tree: one line on a computer, two on a phone. */
export function CategoryRow({
  category: { id, name, photo, isActive, isDraft },
  isTop,
  hasChildren,
  isClosed,
  onFold,
  onActive,
  onRemove,
  handleProps,
  isLifted,
}: CategoryRowProps) {
  return (
    <div
      className={cn(
        'category-row flex items-center gap-2.5 rounded-8 border bg-surface-table lg:min-h-11 lg:pl-3 lg:pr-[5px] max-lg:flex-col max-lg:items-stretch max-lg:gap-2 max-lg:rounded-10 max-lg:bg-white max-lg:p-2 max-lg:pb-2.5 max-lg:pr-2.5',
        isLifted ? 'border-accent bg-white shadow-pop' : 'border-line',
      )}
    >
      <div className="flex min-w-0 grow items-center max-lg:min-h-9">
        {handleProps && (
          <DragHandle
            name={`${name.uk}. Стрілка праворуч робить підкатегорією`}
            {...handleProps}
            className="max-lg:order-last max-lg:h-9 max-lg:w-9 max-lg:items-center"
          />
        )}
        {hasChildren ? (
          <button
            type="button"
            aria-label={`${isClosed ? 'Розгорнути' : 'Згорнути'}: ${name.uk}`}
            aria-expanded={!isClosed}
            onClick={onFold}
            className="relative flex size-[34px] shrink-0 items-center justify-center rounded-8 max-lg:mr-2.5 max-lg:size-9 max-lg:bg-surface-switch"
          >
            <Icon name="chevronDown" stroke={1.5} className={cn('transition-transform', isClosed && '-rotate-90')} />
          </button>
        ) : (
          <span className={cn('shrink-0 max-lg:w-1', handleProps ? 'w-[34px]' : 'w-0')} />
        )}
        <span className="mr-2.5 flex max-lg:hidden">
          <EditLink isExtra href={`/products/categories/${id}`}>
            <ProductPhoto photo={photo} size={28} className="!rounded-6" />
          </EditLink>
        </span>
        <span className="flex min-w-0 grow flex-col items-start gap-0.5 max-lg:gap-1">
          <EditLink
            href={`/products/categories/${id}`}
            className={cn(
              'truncate leading-[16px] max-lg:text-14.5 max-lg:leading-[18px]',
              isTop ? 'font-semibold' : 'font-medium',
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
      </div>
      <div className="flex shrink-0 items-center gap-1.5 max-lg:gap-2.5 max-lg:pl-1">
        <span className="mr-1 flex max-lg:mr-auto">
          <TranslationBadges translated={translatedCodes(name)} />
        </span>
        <span className="mr-1 flex max-lg:mr-0">
          <Toggle isOn={isActive} onChange={onActive} ariaLabel={`Показувати на сайті: ${name.uk}`} />
        </span>
        <IconButton
          icon="pencil"
          label={`Редагувати: ${name.uk}`}
          href={`/products/categories/${id}`}
          className="lg:!size-[34px] max-lg:!size-10"
        />
        <IconButton
          icon="trash"
          tone="danger"
          label={`${TEXT.remove}: ${name.uk}`}
          onClick={onRemove}
          className="lg:!size-[34px] max-lg:!size-10"
        />
      </div>
    </div>
  );
}
