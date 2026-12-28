import type { ManagerComment, Moment } from './orders';

export type RequestState = 'new' | 'progress' | 'done';

/** Message sent through a form on the site. */
export type FormRequest = {
  id: string;
  createdAt: Moment;
  name: string;
  phone: string;
  /** Empty when the form has no such field. */
  email: string;
  /** Name of the form. */
  form: string;
  /** Page the form was sent from. */
  page: string;
  /** Fields that only some forms have. */
  interest?: string;
  message?: string;
  state: RequestState;
  comments: ManagerComment[];
};
