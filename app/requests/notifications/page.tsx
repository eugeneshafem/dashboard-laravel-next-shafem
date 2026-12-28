import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/requests/notifications');

export default function RequestsNotificationsPage() {
  return <SectionStub href="/requests/notifications" />;
}
