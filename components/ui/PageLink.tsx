import { cn } from '@/lib/cn';

/** Address of a page of the shop, opens in a new tab. */
export function PageLink({ href, className }: { href: string; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'page-link text-accent-text underline decoration-transparent underline-offset-2 transition-colors [overflow-wrap:anywhere] hover:decoration-current',
        className,
      )}
    >
      {href}
    </a>
  );
}
