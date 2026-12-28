'use client';

import { useState } from 'react';

/** Selected table rows. */
export function useSelection() {
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set());

  return {
    ids,
    count: ids.size,
    has: (id: string) => ids.has(id),
    clear: () => setIds(new Set()),
    toggle: (id: string) =>
      setIds((prev) => {
        const next = new Set(prev);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    /** Selects all the given rows, or clears them when all are already selected. */
    toggleAll: (all: string[]) =>
      setIds((prev) => {
        const next = new Set(prev);
        const isFull = all.every((id) => prev.has(id));
        all.forEach((id) => (isFull ? next.delete(id) : next.add(id)));
        return next;
      }),
  };
}

export type Selection = ReturnType<typeof useSelection>;
