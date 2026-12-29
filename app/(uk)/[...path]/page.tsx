import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TEXT } from '@/config/texts';

export const metadata: Metadata = { title: TEXT.notFoundTitle };

/** Prepared on the first visit and kept, not streamed: that is why the answer has the status 404. */
export const generateStaticParams = () => [];

/** Any address that has no page: shows not-found.tsx with the menu and the header. */
export default function UnknownPage() {
  notFound();
}
