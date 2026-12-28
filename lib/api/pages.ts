// STUB: reads the files from data/. BACKEND: replace the bodies with requests to the Laravel API.
import { AUTHORS } from '@/data/blog';
import { PAGES, PAGE_DETAILS } from '@/data/pages';
import { copyRecord } from '@/lib/catalogRecord';
import { emptyPage } from '@/lib/pageForm';
import type { PageForm, ShopPage } from '@/types/pages';

/** Pages of the shop, the last changed first. */
export async function getPages(): Promise<ShopPage[]> {
  return PAGES;
}

export async function getPageForm(id: string): Promise<PageForm | undefined> {
  const page = PAGES.find((item) => item.id === id);
  if (!page) return undefined;
  const { name, slug, template, isActive, isDraft, changedAt, changedBy } = page;
  const empty = emptyPage();
  return {
    ...empty,
    id,
    name: { uk: name.uk, ru: name.ru ?? '', en: name.en ?? '' },
    slug,
    template,
    isActive,
    isDraft,
    history: {
      addedBy: AUTHORS[0],
      addedAt: '2026-11-02T11:20',
      changedBy: AUTHORS.find((author) => author.name === changedBy) ?? AUTHORS[0],
      changedAt,
    },
    ...PAGE_DETAILS[id],
  };
}

/** A new page with the content of another one. */
export async function getPageCopy(id: string): Promise<PageForm | undefined> {
  const form = await getPageForm(id);
  if (!form) return undefined;
  const { copy, number } = copyRecord(form, PAGES);
  return { ...copy, slug: `${form.slug || form.id}-${number}`, history: undefined };
}
