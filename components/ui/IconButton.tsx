import Link from 'next/link';
import type { ComponentProps } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { cn } from '@/lib/cn';

const SIZES = {
  md: 'size-[38px] max-lg:size-11',
  row: 'size-9 max-lg:size-11',
  'row-wide': 'h-9 w-16 max-lg:h-11',
  sm: 'size-8 max-lg:size-11',
};

type Look = {
  icon: IconName;
  /** Name for screen readers and the browser hint. */
  label: string;
  size?: keyof typeof SIZES;
  iconSize?: number;
  tone?: 'default' | 'danger';
  /** Grey while the content under the button is open. */
  isPressed?: boolean;
  /** Number of applied filters: green frame and a circle in the corner. */
  count?: number;
  className?: string;
};

type IconButtonProps =
  | (Look & Omit<ComponentProps<'button'>, keyof Look> & { href?: undefined })
  | (Look & Omit<ComponentProps<typeof Link>, keyof Look>);

export function IconButton({
  icon,
  label,
  size = 'md',
  iconSize = 16,
  tone = 'default',
  isPressed,
  count,
  className,
  ...rest
}: IconButtonProps) {
  const classes = cn(
    'icon-btn fill inline-flex shrink-0 items-center justify-center rounded-8 border disabled:opacity-50 [--fill:theme(colors.surface.hover)]',
    isPressed ? 'bg-surface-switch' : 'bg-white',
    tone === 'danger' ? 'text-danger' : 'text-ink',
    SIZES[size],
    count ? 'relative border-accent' : 'border-line-field',
    className,
  );
  const content = (
    <>
      <Icon name={icon} size={iconSize} />
      {Boolean(count) && (
        <span className="absolute -right-[9px] -top-[9px] flex size-5 items-center justify-center rounded-full bg-accent text-11 font-bold text-white">
          {count}
        </span>
      )}
    </>
  );

  if (rest.href !== undefined) {
    return (
      <Link aria-label={label} title={label} className={classes} {...(rest as ComponentProps<typeof Link>)}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} title={label} className={classes} {...(rest as ComponentProps<'button'>)}>
      {content}
    </button>
  );
}
