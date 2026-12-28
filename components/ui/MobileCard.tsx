'use client';

import type { ReactNode } from 'react';
import { Checkbox } from './Checkbox';

type MobileCardProps = {
  title: string;
  /** Status in the top right corner. */
  status?: ReactNode;
  note?: ReactNode;
  isSelected?: boolean;
  onSelect?: () => void;
  rows: { label: string; value: ReactNode; note?: ReactNode }[];
  /** Buttons at the bottom. */
  actions?: ReactNode;
  /** Opened content under the buttons. */
  children?: ReactNode;
};

/** Table row on a phone. */
export function MobileCard({ title, status, note, isSelected, onSelect, rows, actions, children }: MobileCardProps) {
  return (
    <article className="mobile-card rounded-12 border border-line bg-white p-3.5">
      <div className="flex items-center gap-2.5">
        {onSelect && <Checkbox aria-label={`Вибрати ${title}`} checked={isSelected ?? false} onChange={onSelect} />}
        <h2 className="min-w-0 grow truncate text-16 font-semibold leading-[20px]">{title}</h2>
        {status}
      </div>
      {note && <p className="pb-3 pt-1 text-13 leading-[16px] text-ink-medium">{note}</p>}
      <dl>
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 border-t border-line py-[9px]">
            <dt className="shrink-0 self-start text-13 leading-[18px] text-ink-secondary">{row.label}</dt>
            <dd className="min-w-0 text-right">
              <div className="text-14 font-medium leading-[17px]">{row.value}</div>
              {row.note && <div className="pt-0.5 text-13 leading-[16px] text-ink-medium">{row.note}</div>}
            </dd>
          </div>
        ))}
      </dl>
      {actions && <div className="flex gap-2 border-t border-line pt-3">{actions}</div>}
      {children}
    </article>
  );
}
