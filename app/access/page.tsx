import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/access');

export default function AccessPage() {
  return <SectionStub href="/access" />;
}
