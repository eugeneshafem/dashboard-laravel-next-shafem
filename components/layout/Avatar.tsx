import { cn } from '@/lib/cn';

export function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'avatar flex shrink-0 items-center justify-center rounded-full bg-accent-light text-12 font-bold text-accent-text',
        className,
      )}
    >
      {initials}
    </span>
  );
}
