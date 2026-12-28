// STUB: reads the files from data/. BACKEND: replace the bodies with requests to the Laravel API.
import { ROLES, USERS } from '@/data/access';
import { shopToday } from '@/lib/dates';
import type { PanelUser, Role } from '@/types/access';

export async function getPanelUsers(): Promise<PanelUser[]> {
  const now = shopToday();
  return USERS.map((user) => ({ ...user, lastLogin: user.lastLogin?.replace('TODAY', now) }));
}

export async function getRoles(): Promise<Role[]> {
  return ROLES;
}
