import type { Moment } from './orders';

export type Author = { name: string; gender: 'female' | 'male' };

/** Who added and who changed an article or a page. */
export type RecordHistory = { addedBy: Author; addedAt: Moment; changedBy: Author; changedAt: Moment };
