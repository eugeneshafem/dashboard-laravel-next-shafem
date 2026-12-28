import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from './PageHead';
import { MobileBack } from './RecordHead';
import { StickyBar } from './StickyBar';

type EditHeadProps = {
  crumbs: Crumb[];
  /** List the record belongs to: link above the page on a phone. */
  backHref: string;
  /** Buttons on a computer. On a phone they are in <BottomBar>. */
  actions?: ReactNode;
  /** Icon buttons next to the link on a phone. */
  mobileActions?: ReactNode;
  /** While the page is scrolled, the name and the buttons stay on top (computer). */
  isSticky?: boolean;
  /** Visible heading on a phone. */
  hasMobileTitle?: boolean;
};

/** Top of an edit page. The design has no big heading, so the h1 is only for screen readers. */
export function EditHead({ crumbs, backHref, actions, mobileActions, isSticky, hasMobileTitle }: EditHeadProps) {
  const title = crumbs.at(-1)?.title ?? '';
  const head = (
    <div className="edit-head flex min-h-[38px] items-center justify-between gap-6 max-lg:hidden">
      <Breadcrumbs items={crumbs} />
      <div className="flex shrink-0 gap-2">{actions}</div>
    </div>
  );
  return (
    <>
      <div className="flex items-start justify-between lg:hidden">
        <MobileBack href={backHref} />
        {mobileActions && <div className="-mt-2.5 flex gap-3.5">{mobileActions}</div>}
      </div>
      <h1 className={hasMobileTitle ? 'text-20 font-bold leading-[24px] lg:sr-only' : 'sr-only'}>{title}</h1>
      {isSticky ? (
        <StickyBar isCompact title={title} actions={actions}>
          {head}
        </StickyBar>
      ) : (
        head
      )}
    </>
  );
}
