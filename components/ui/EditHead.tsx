import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from './PageHead';
import { MobileBack } from './RecordHead';

type EditHeadProps = {
  crumbs: Crumb[];
  /** List the record belongs to: link above the page on a phone. */
  backHref: string;
  /** Buttons on a computer. On a phone they are in <BottomBar>. */
  actions?: ReactNode;
};

/** Top of an edit page. The design has no big heading, so the h1 is only for screen readers. */
export function EditHead({ crumbs, backHref, actions }: EditHeadProps) {
  return (
    <>
      <MobileBack href={backHref} />
      <h1 className="sr-only">{crumbs.at(-1)?.title}</h1>
      <div className="edit-head flex min-h-[38px] items-center justify-between gap-6 max-lg:hidden">
        <Breadcrumbs items={crumbs} />
        <div className="flex shrink-0 gap-2">{actions}</div>
      </div>
    </>
  );
}
