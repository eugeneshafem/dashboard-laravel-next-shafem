import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/pages');

export default function PagesPage() {
  return <SectionStub href="/pages" />;
}
