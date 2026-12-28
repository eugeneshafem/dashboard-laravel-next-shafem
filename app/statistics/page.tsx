import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/statistics');

export default function StatisticsPage() {
  return <SectionStub href="/statistics" />;
}
