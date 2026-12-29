import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoleEditor } from '@/components/sections/access/RoleEditor';
import { getPanelUsers, getRoles } from '@/lib/api/access';

type Props = { params: Promise<{ id: string }> };

const findRole = async ({ params }: Props) => {
  const [{ id }, roles] = await Promise.all([params, getRoles()]);
  return roles.find((role) => role.id === id);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await findRole(props))?.name ?? 'Роль' };
}

export default async function RolePage(props: Props) {
  const [role, users] = await Promise.all([findRole(props), getPanelUsers()]);
  if (!role) notFound();
  return <RoleEditor key={role.id} role={role} users={users} />;
}
