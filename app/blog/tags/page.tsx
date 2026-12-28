import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/blog/tags');

export default function BlogTagsPage() {
  return <SectionStub href="/blog/tags" />;
}
