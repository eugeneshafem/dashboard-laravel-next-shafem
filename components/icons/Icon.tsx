import { cn } from '@/lib/cn';
import { ICONS, type IconName } from './paths';

type IconProps = {
  name: IconName;
  /** Width in px. Default is the size from the design. */
  size?: number;
  /** Line thickness in px at the given size. */
  stroke?: number;
  className?: string;
};

export function Icon({ name, size, stroke, className }: IconProps) {
  const icon: { w: number; h: number; d: string; stroke?: number; fill?: boolean } = ICONS[name];
  const width = size ?? icon.w;
  const scale = icon.w / width;
  return (
    <svg
      width={width}
      height={icon.h / scale}
      viewBox={`0 0 ${icon.w} ${icon.h}`}
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {icon.fill ? (
        <path d={icon.d} fill="currentColor" />
      ) : (
        <path
          d={icon.d}
          stroke="currentColor"
          strokeWidth={(stroke ?? icon.stroke ?? 1) * scale}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
