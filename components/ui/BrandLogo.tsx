import Image from 'next/image';
import { cn } from '@/lib/cn';
import type { Brand } from '@/types/brand';

type BrandLogoProps = {
  logo: NonNullable<Brand['logo']>;
  name: string;
  /** Preview on the brand page. */
  isLarge?: boolean;
};

/** Logo of a brand in a frame. STUB: until the pictures are uploaded, the name is drawn. */
export function BrandLogo({ logo, name, isLarge }: BrandLogoProps) {
  return (
    <span
      className={cn(
        'brand-logo relative flex shrink-0 items-center justify-center overflow-hidden border border-line font-bold text-ink-medium',
        isLarge
          ? 'h-[180px] w-full rounded-10 bg-surface text-30 max-lg:h-[120px] max-lg:bg-white max-lg:text-26'
          : 'h-10 w-[72px] rounded-8 bg-white text-11 max-lg:h-11',
      )}
    >
      {logo.src ? (
        <Image
          src={logo.src}
          alt={isLarge ? name : ''}
          fill
          sizes={isLarge ? '358px' : '72px'}
          unoptimized={logo.src.startsWith('blob:')}
          className={cn('object-contain', isLarge ? 'p-6' : 'p-1.5')}
        />
      ) : (
        <span aria-hidden={!isLarge} className="truncate px-1 leading-[1.4]">
          {name}
        </span>
      )}
    </span>
  );
}
