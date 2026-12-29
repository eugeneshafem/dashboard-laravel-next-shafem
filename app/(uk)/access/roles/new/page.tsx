import type { Metadata } from 'next';
import { RoleEditor } from '@/components/sections/access/RoleEditor';
import { emptyRole } from '@/lib/access';

export const metadata: Metadata = { title: 'Нова роль' };

export default function NewRolePage() {
  return <RoleEditor role={emptyRole()} users={[]} />;
}
