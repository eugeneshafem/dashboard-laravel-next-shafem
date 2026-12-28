import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { Icon } from '@/components/icons/Icon';
import { ICONS, type IconName } from '@/components/icons/paths';
import { cn } from '@/lib/cn';

const VARIANTS = {
  primary: 'bg-accent font-semibold text-white [--fill:theme(colors.accent.hover)]',
  secondary: 'border border-line-field bg-white font-medium text-ink [--fill:theme(colors.surface.hover)]',
  soft: 'bg-accent-light font-semibold text-accent-text [--fill:theme(colors.status.sent)]',
  /** Action that is not available now. */
  muted: 'bg-surface-switch font-medium text-ink-secondary [--fill:transparent] disabled:!opacity-100',
  danger: 'bg-danger font-semibold text-white [--fill:theme(colors.danger.hover)]',
  'danger-outline':
    'border border-danger-line bg-white max-lg:border-danger font-medium text-danger [--fill:theme(colors.surface.hover)]',
};

const SIZES = {
  md: 'h-[38px] gap-[9px] rounded-8 text-13 max-lg:h-11 max-lg:text-14',
  sm: 'h-8 rounded-7 text-12.5 max-lg:h-9 max-lg:rounded-8 max-lg:text-13.5',
  xs: 'h-7 gap-[9px] rounded-8 text-12.5',
};

type ButtonLook = {
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: IconName;
  /** Arrow at the end: the button opens a list. */
  hasList?: boolean;
  /** Wider side padding, as in the confirmation window. */
  wide?: boolean;
  className?: string;
};

type AsButton = ButtonLook &
  Omit<ComponentProps<'button'>, keyof ButtonLook> & { href?: undefined; loading?: boolean; loadingText?: string };
type AsLink = ButtonLook & Omit<ComponentProps<typeof Link>, keyof ButtonLook>;

function padding({ icon, size, hasList, wide }: Omit<ButtonLook, 'children'>) {
  if (size === 'sm') return 'px-3 max-lg:px-3.5';
  if (hasList) return 'pl-4 pr-[13px] max-lg:pr-4';
  if (icon && ICONS[icon].w === 16) return wide ? 'pl-3.5 pr-4' : 'pl-[13px] pr-[15px]';
  return icon || wide ? 'px-4' : 'px-[15px]';
}

export function Button(props: AsButton | AsLink) {
  const { variant = 'primary', size = 'md', icon, hasList, wide, className, children, ...rest } = props;
  const classes = cn(
    'btn fill inline-flex shrink-0 items-center justify-center whitespace-nowrap disabled:opacity-50 aria-busy:opacity-100',
    VARIANTS[variant],
    SIZES[size],
    padding({ icon, size, hasList, wide }),
    className,
  );

  if (rest.href !== undefined) {
    return (
      <Link className={classes} {...(rest as ComponentProps<typeof Link>)}>
        {icon && <Icon name={icon} />}
        {children}
      </Link>
    );
  }

  const { loading, loadingText, disabled, type = 'button', ...button } = rest as Omit<AsButton, keyof ButtonLook>;
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...button}>
      {loading ? <Icon name="spinner" className="animate-spin" /> : icon && <Icon name={icon} />}
      {loading && loadingText ? loadingText : children}
      {hasList && <Icon name="chevronDown" size={14} stroke={1.283} />}
    </button>
  );
}
