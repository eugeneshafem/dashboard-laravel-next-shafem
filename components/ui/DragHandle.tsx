import type { ComponentProps } from 'react';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

/** Six dots that move a row. Pass handleProps of useDragSort. */
export function DragHandle({ name, className, ...events }: { name: string } & ComponentProps<'button'>) {
  return (
    <button
      type="button"
      aria-label={`Змінити порядок: ${name}. Стрілки вгору та вниз`}
      title="Перетягніть, щоб змінити порядок"
      className={cn(
        'drag-handle relative flex w-4 shrink-0 cursor-grab touch-none justify-center text-ink-secondary transition-colors before:absolute before:-inset-2 hover:text-ink active:cursor-grabbing',
        className,
      )}
      {...events}
    >
      <Icon name="drag" />
    </button>
  );
}
