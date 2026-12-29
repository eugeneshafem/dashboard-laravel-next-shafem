import type { Metadata } from 'next';
import { UserEditor } from '@/components/sections/access/UserEditor';
import { emptyUser } from '@/lib/access';
import { getPanelUsers, getRoles } from '@/lib/api/access';

export const metadata: Metadata = { title: 'Новий користувач' };

export default async function NewUserPage() {
  const [users, roles] = await Promise.all([getPanelUsers(), getRoles()]);
  return <UserEditor user={emptyUser()} users={users} roles={roles} />;
}
