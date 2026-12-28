import type { Author } from './history';
import type { Moment } from './orders';

/** edit includes view: a section that cannot be opened cannot be edited either. */
export type AccessLevel = 'view' | 'edit';

/** Address of a section or a subsection → what is allowed. No key: no access. */
export type Rights = Record<string, AccessLevel>;

export type Role = { id: string; name: string; rights: Rights };

/** Person who signs in to the panel. */
export type PanelUser = {
  id: string;
  firstName: string;
  lastName: string;
  gender: Author['gender'];
  email: string;
  phone: string;
  /** Id of the role; empty for a new user. */
  role: string;
  /** The main administrator: the only user who cannot be deleted, switched off or get another role. */
  isMain?: boolean;
  isOn: boolean;
  /** Empty until the first visit. */
  lastLogin?: Moment;
  addedBy: Author;
  addedAt: Moment;
};
