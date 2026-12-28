import type { ReactNode } from 'react';

/** Panel stuck to the bottom of a phone: page buttons, selected rows. Takes its own place at the end of the page. */
export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="h-[62px] shrink-0 lg:hidden" />
      <div className="bottom-bar fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-line bg-white px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 lg:hidden print:hidden">
        {children}
      </div>
    </>
  );
}
