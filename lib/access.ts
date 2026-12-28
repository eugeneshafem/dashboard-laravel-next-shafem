// Users and roles of the panel: names, the list of sections, rights.
import { MENU } from '@/config/menu';
import { SETTINGS_TABS } from '@/config/settings-tabs';
import type { AccessLevel, PanelUser, Rights, Role } from '@/types/access';
import { formatMoment, formatTime, shopToday } from './dates';

/** Id of the role with all the rights. It cannot be changed or deleted. */
export const ADMIN_ROLE = 'admin';

export const ACCESS_TABS = [
  { value: 'users', label: 'Користувачі' },
  { value: 'roles', label: 'Ролі' },
];

export type AccessSection = { id: string; title: string; children: { id: string; title: string }[] };

/** Tabs of a page that get their own rights. */
const PAGE_TABS: Record<string, readonly { value: string; label: string }[]> = {
  '/settings': SETTINGS_TABS,
  '/access': ACCESS_TABS,
};

/** Rows of the table of rights: the side menu and the tabs of the two system pages. */
export const SECTIONS: AccessSection[] = MENU.flatMap(({ items }) =>
  items.map(({ title, href, children = [] }) => ({
    id: href,
    title,
    children:
      PAGE_TABS[href]?.map(({ value, label }) => ({ id: `${href}?tab=${value}`, title: label })) ??
      children.map((page) => ({ id: page.href, title: page.title })),
  })),
);

/** Ids that keep the rights: the subsections, or the section itself when it has none. */
export const rightIds = ({ id, children }: AccessSection) =>
  children.length ? children.map((child) => child.id) : [id];

const ALL_IDS = SECTIONS.flatMap(rightIds);
export const FULL_RIGHTS: Rights = Object.fromEntries(ALL_IDS.map((id) => [id, 'edit']));

/** All these sections have the level. */
export const hasLevel = (rights: Rights, ids: string[], level: AccessLevel) =>
  ids.every((id) => rights[id] === 'edit' || rights[id] === level);

/** Rights after a press on a checkbox: «Редагування» brings «Перегляд», without «Перегляд» nothing is left. */
export function toggleLevel(rights: Rights, ids: string[], level: AccessLevel): Rights {
  const isOn = hasLevel(rights, ids, level);
  const next = { ...rights };
  for (const id of ids) {
    if (level === 'edit') next[id] = isOn ? 'view' : 'edit';
    else if (isOn) delete next[id];
    else next[id] ??= 'view';
  }
  return next;
}

/** «Усе»: gives everything or takes everything away. */
export function toggleAll(rights: Rights, ids: string[]): Rights {
  const isOn = hasLevel(rights, ids, 'edit');
  const next = { ...rights };
  for (const id of ids) {
    if (isOn) delete next[id];
    else next[id] = 'edit';
  }
  return next;
}

/** «Усі замовлення» → «усі замовлення», but «SEO» stays. */
const lowerFirst = (text: string) => (/^\p{Lu}\p{Lu}/u.test(text) ? text : text[0].toLowerCase() + text.slice(1));

/** Lines of the list of roles: «Замовлення: усі замовлення, статуси», then the sections without subsections. */
export function accessLines({ id, rights }: Role): { title: string; text?: string }[] {
  if (id === ADMIN_ROLE || hasLevel(rights, ALL_IDS, 'edit')) return [{ title: 'Усі розділи та підрозділи' }];
  const opened = SECTIONS.map((section) => ({
    ...section,
    children: section.children.filter((child) => rights[child.id]),
  }));
  const groups = opened
    .filter(({ children }) => children.length)
    .map(({ title, children }) => ({
      title: `${title}:`,
      text: children.map((child) => lowerFirst(child.title)).join(', '),
    }));
  const single = SECTIONS.filter(({ children, id: section }) => !children.length && rights[section]);
  return single.length ? [...groups, { title: single.map(({ title }) => title).join(', ') }] : groups;
}

export const userName = ({ firstName, lastName }: Pick<PanelUser, 'firstName' | 'lastName'>) =>
  `${firstName.trim()} ${lastName.trim()}`.trim();

export const userInitials = ({ firstName, lastName }: Pick<PanelUser, 'firstName' | 'lastName'>) =>
  `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase();

/** «Сьогодні, 09:12» or «24.12.2026, 17:30» */
export function loginLabel({ lastLogin }: PanelUser) {
  if (!lastLogin) return '—';
  return lastLogin.startsWith(shopToday()) ? `Сьогодні, ${formatTime(lastLogin)}` : formatMoment(lastLogin, ', ');
}

/** The panel must keep at least one administrator. */
export const isLastAdmin = (user: PanelUser, users: PanelUser[]) =>
  user.role === ADMIN_ROLE && users.filter(({ role }) => role === ADMIN_ROLE).length === 1;

export const toRoleOptions = (roles: Role[]) =>
  roles.map(({ id, name }) => ({ value: id, label: name, tone: 'neutral' as const }));

export const emptyUser = (): PanelUser => ({
  id: '',
  firstName: '',
  lastName: '',
  gender: 'male',
  email: '',
  phone: '',
  role: '',
  isOn: true,
  addedBy: { name: '', gender: 'male' },
  addedAt: '',
});

export const emptyRole = (): Role => ({ id: '', name: '', rights: {} });
