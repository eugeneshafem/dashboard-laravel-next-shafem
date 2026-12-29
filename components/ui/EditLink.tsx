import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type EditLinkProps = {
  href: string;
  /** Picture next to a name that is a link too: the keyboard and screen readers skip it. */
  isExtra?: boolean;
  className?: string;
  children: ReactNode;
};

/** CLIENT: the number, the picture and the name in a list open the record, like the button with a pencil. */
export function EditLink({ href, isExtra, className, children }: EditLinkProps) {
  return (
    <Link
      href={href}
      {...(isExtra && { tabIndex: -1, 'aria-hidden': true })}
      className={cn('edit-link w-fit max-w-full cursor-pointer transition-colors hover:text-accent-text', className)}
    >
      {children}
    </Link>
  );
}
