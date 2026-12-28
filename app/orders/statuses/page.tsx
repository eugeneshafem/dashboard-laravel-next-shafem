import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/orders/statuses');

export default function OrdersStatusesPage() {
  return <SectionStub href="/orders/statuses" />;
}
