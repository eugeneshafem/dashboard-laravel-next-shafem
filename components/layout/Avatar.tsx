import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

/** CLIENT: the logo in a light green circle instead of the initials of the user. */
export function Avatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'avatar flex shrink-0 items-center justify-center rounded-full bg-accent-light text-accent-text',
        className,
      )}
    >
      {/* The outline makes the thin lines of the logo readable at this size */}
      <Icon name="logo" size={22} className="translate-y-px overflow-visible stroke-current [stroke-width:1.1]" />
    </span>
  );
}
