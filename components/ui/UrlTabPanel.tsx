'use client';

import { Fragment, type ReactNode } from 'react';
import { useUrlState } from '@/hooks/useUrlState';

type UrlTabPanelProps = {
  /** The same key as in UrlTabs. */
  param: string;
  /** Content by tab value; the first one is shown when the address has no known value. */
  panels: { value: string; content: ReactNode }[];
};

/** Content of the tab chosen with UrlTabs. All panels come with the page, so they change at once. */
export function UrlTabPanel({ param, panels }: UrlTabPanelProps) {
  const current = useUrlState().params.get(param);
  const { value, content } = panels.find((panel) => panel.value === current) ?? panels[0];
  return <Fragment key={value}>{content}</Fragment>;
}
