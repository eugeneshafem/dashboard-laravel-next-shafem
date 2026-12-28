import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/orders/notifications');

export default function OrdersNotificationsPage() {
  return <SectionStub href="/orders/notifications" />;
}
