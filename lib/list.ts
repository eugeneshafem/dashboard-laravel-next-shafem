type WithId = { id: string };

/** Puts the item on the place of another one. */
export function moveTo<Item extends WithId>(items: Item[], id: string, overId: string): Item[] {
  const from = items.findIndex((item) => item.id === id);
  const to = items.findIndex((item) => item.id === overId);
  if (from < 0 || to < 0 || from === to) return items;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Changes one item of a list. */
export const patchItem = <Item extends WithId>(items: Item[], id: string, values: Partial<Item>): Item[] =>
  items.map((item) => (item.id === id ? { ...item, ...values } : item));
