'use client';

import { SETTINGS } from '@/config/settings';
import { useUrlState } from './useUrlState';

/** Rows of the current page (?page=2&rows=50) and the props for <Pagination>. */
export function usePagedRows<Row>(found: Row[]) {
  const { params } = useUrlState();
  const pageSize = SETTINGS.pageSizes.find((n) => String(n) === params.get('rows')) ?? SETTINGS.pageSizes[0];
  const last = Math.max(1, Math.ceil(found.length / pageSize));
  const page = Math.min(last, Math.max(1, Math.trunc(Number(params.get('page'))) || 1));
  return {
    rows: found.slice((page - 1) * pageSize, page * pageSize),
    pages: { total: found.length, page, pageSize },
  };
}
