import { SectionStub } from '@/components/sections/SectionStub';
import { menuMetadata } from '@/lib/menu';

export const metadata = menuMetadata('/settings');

export default function SettingsPage() {
  return <SectionStub href="/settings" />;
}
