import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/requests');

export default function RequestsPage() {
  return <SectionStub href="/requests" />;
}
