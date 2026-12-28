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
  className,
  ...rest
}: IconButtonProps) {
  const classes = cn(
    'icon-btn fill inline-flex shrink-0 items-center justify-center rounded-8 border border-line-field disabled:opacity-50 [--fill:theme(colors.surface.hover)]',
    isPressed ? 'bg-surface-switch' : 'bg-white',
    tone === 'danger' ? 'text-danger' : 'text-ink',
    SIZES[size],
    className,
  );
  const content = <Icon name={icon} size={iconSize} />;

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
