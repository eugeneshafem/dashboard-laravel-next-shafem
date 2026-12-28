import Image from 'next/image';
import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

type ProductPhotoProps = { photo?: string; size?: number; className?: string };

/** Square product picture or a box icon when there is no photo. The name is always next to it, so alt is empty. */
export function ProductPhoto({ photo, size = 48, className }: ProductPhotoProps) {
  const box = cn('product-photo shrink-0 rounded-6 max-lg:rounded-8', className);
  if (photo) {
    return (
      <Image
        src={photo}
        alt=""
        width={size}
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
      style={{ width: size, height: size }}
    >
      <Icon name="noPhoto" size={size <= 32 ? 14 : undefined} />
    </span>
  );
}
