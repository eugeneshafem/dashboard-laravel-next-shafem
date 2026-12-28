import Image from 'next/image';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

type ProductPhotoProps = { photo?: string; size?: number; width?: number; isCover?: boolean; className?: string };

/** Product picture, square by default; isCover takes the whole width. Shown or a box icon when there is no photo. The name is always next to it, so alt is empty. */
export function ProductPhoto({ photo, size = 48, width = size, isCover, className }: ProductPhotoProps) {
  const box = cn('product-photo shrink-0 rounded-6 max-lg:rounded-8', isCover && 'w-full', className);
  if (photo) {
    return (
      <Image
        src={photo}
        alt=""
        width={width}
        height={size}
        unoptimized={photo.startsWith('blob:')}
        className={cn(box, 'object-cover')}
        style={{ height: size }}
      />
    );
  }
  return (
    <span
      className={cn(box, 'flex items-center justify-center bg-accent-light text-accent-text')}
      style={{ width: isCover ? undefined : width, height: size }}
    >
      <Icon name="noPhoto" size={size <= 32 ? 14 : undefined} />
    </span>
  );
}
