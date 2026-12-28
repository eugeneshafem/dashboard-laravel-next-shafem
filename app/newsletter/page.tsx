import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/newsletter');

export default function NewsletterPage() {
  return <SectionStub href="/newsletter" />;
}
