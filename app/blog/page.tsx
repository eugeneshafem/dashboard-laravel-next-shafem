import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/blog');

export default function BlogPage() {
  return <SectionStub href="/blog" />;
}
