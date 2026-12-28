import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/orders/ttn-batches');

export default function OrdersTtnBatchesPage() {
  return <SectionStub href="/orders/ttn-batches" />;
}
