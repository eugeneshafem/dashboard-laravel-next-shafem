// Row of a list that is dragged by its handle: a copy flies under the cursor, a dashed place waits for it.

/** Copy of the row with the live state of its fields: cloneNode keeps only the attributes. */
function copyRow(row: HTMLElement): HTMLElement {
  const copy = row.cloneNode(true) as HTMLElement;
  const fields = row.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
  copy.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea').forEach((field, index) => {
    const source = fields[index];
    // A file field does not let its value be set
    if (field.type !== 'file') field.value = source.value;
    if ('checked' in field && 'checked' in source) field.checked = source.checked;
    // A radio button with the same name would switch off the real one
    field.removeAttribute('name');
  });
  copy.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
  copy.removeAttribute('data-sort-id');
  return copy;
}

/** A table row needs a table around it, scrolled sideways like the real one. */
function copyTableRow(row: HTMLElement): { content: HTMLElement; frame: HTMLElement; showSame: () => void } {
  const table = row.closest('table')!;
  const frame = table.parentElement!;
  const scroller = frame.cloneNode(false) as HTMLElement;
  const tableCopy = table.cloneNode(false) as HTMLElement;
  const body = document.createElement('tbody');
  const columns = table.querySelector('colgroup');
  const copy = copyRow(row);
  copy.classList.add('!bg-white');
  body.append(copy);
  if (columns) tableCopy.append(columns.cloneNode(true));
  tableCopy.append(body);
  scroller.append(tableCopy);
  scroller.style.overflow = 'hidden';
  return { content: scroller, frame, showSame: () => (scroller.scrollLeft = frame.scrollLeft) };
}

export type DragLayer = {
  /** The flying copy. */
  row: HTMLElement;
  /** Dashed place where the row will stand. */
  place: HTMLElement;
  /** Visible box of the row before the start. */
  box: { left: number; top: number; width: number; height: number };
  remove: () => void;
};

export function createDragLayer(source: HTMLElement): DragLayer {
  const isTable = source.tagName === 'TR';
  const table = isTable ? copyTableRow(source) : undefined;
  const { top, height } = source.getBoundingClientRect();
  const { left, width } = (table?.frame ?? source).getBoundingClientRect();
  // On a phone the row is a card, or has a card inside
  const card = [source, source.firstElementChild!].find((item) => parseFloat(getComputedStyle(item).borderLeftWidth));
  // Fields without a frame of their own get some air around them
  const air = isTable || card ? 0 : 6;
  const { font, color, letterSpacing } = getComputedStyle(source);

  const row = document.createElement('div');
  row.className =
    'drag-row pointer-events-none list-none fixed left-0 top-0 z-20 bg-white shadow-pop outline outline-1 outline-accent';
  row.append(table?.content ?? copyRow(source));
  row.inert = true;
  Object.assign(row.style, {
    font,
    color,
    letterSpacing,
    margin: `${-air}px`,
    padding: `${air}px`,
    width: `${width + air * 2}px`,
    borderRadius: card ? getComputedStyle(card).borderRadius : '8px',
    overflow: isTable ? 'hidden' : '',
    transform: `translate(${left}px, ${top}px)`,
  });

  const place = document.createElement('div');
  place.className =
    'drag-place pointer-events-none fixed left-0 top-0 z-20 rounded-8 border border-dashed border-accent bg-accent-light/60';
  place.setAttribute('aria-hidden', 'true');
  place.style.width = `${width}px`;

  document.body.append(place, row);
  table?.showSame();
  return {
    row,
    place,
    box: { left, top, width, height },
    remove: () => {
      row.remove();
      place.remove();
    },
  };
}
