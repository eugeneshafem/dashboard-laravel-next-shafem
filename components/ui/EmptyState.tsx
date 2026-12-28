import type { ReactNode } from 'react';
import { TEXT } from '@/config/texts';

type EmptyStateProps = { title?: string; text?: string; action?: ReactNode };

/** Instead of a table when nothing is found. */
export function EmptyState({ title = TEXT.emptyTitle, text = TEXT.emptyText, action }: EmptyStateProps) {
  return (
    <div className="empty-state flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-9 border border-line bg-surface-table p-6 text-center">
      <p className="text-15 font-semibold leading-[18px]">{title}</p>
      <p className="text-13 leading-[16px] text-ink-secondary">{text}</p>
      {action}
    </div>
  );
}
