import type { ReactNode } from 'react';

/** Caption and value while the order is not being edited. */
export function OrderField({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <div className="order-field flex min-w-0 flex-col gap-1 max-lg:gap-[3px]">
      <p className="text-12 font-medium leading-[15px] text-ink-secondary max-lg:font-normal">{label}</p>
      <div className="text-13.5 font-medium leading-[19px] [overflow-wrap:anywhere] max-lg:text-14 max-lg:leading-[17px]">
        {children ?? (value || '—')}
      </div>
    </div>
  );
}
