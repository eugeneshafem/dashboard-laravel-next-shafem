import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { UserEditor } from '@/components/sections/access/UserEditor';
import { userName } from '@/lib/access';
import { getPanelUsers, getRoles } from '@/lib/api/access';

type Props = { params: Promise<{ id: string }> };

const findUser = async ({ params }: Props) => {
  const [{ id }, users] = await Promise.all([params, getPanelUsers()]);
  return { users, user: users.find((user) => user.id === id) };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { user } = await findUser(props);
  return { title: user ? userName(user) : 'Користувач' };
}

export default async function UserPage(props: Props) {
  const [{ user, users }, roles] = await Promise.all([findUser(props), getRoles()]);
  if (!user) notFound();
  return <UserEditor key={user.id} user={user} users={users} roles={roles} />;
}
