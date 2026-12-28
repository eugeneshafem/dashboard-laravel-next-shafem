import type { Moment, TtnState } from './orders';

export type BatchState = 'forming' | 'done' | 'partial' | 'failed';

export type BatchOrder = {
  id: string;
  buyer: string;
  /** none: the TTN was deleted. */
  state: 'created' | 'failed' | 'queued' | 'none';
  number?: string;
  parcel?: TtnState;
  attempts: number;
  error?: string;
  processedAt?: Moment;
};

export type BatchReport = { id: string; file: string; email: string; at: Moment };

export type Batch = {
  id: string;
  state: BatchState;
  total: number;
  created: number;
  errors: number;
  author: string;
  createdAt: Moment;
  orders: BatchOrder[];
  reports: BatchReport[];
};
