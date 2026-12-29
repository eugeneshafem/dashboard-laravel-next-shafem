// Work with a table inside the text editor. Joined cells are counted by the places they take.
type Cell = HTMLTableCellElement;
type Grid = (Cell | undefined)[][];
export type CellBox = { top: number; left: number; bottom: number; right: number };

/** Every place of the table with the cell that covers it. */
function gridOf(table: HTMLTableElement): Grid {
  const grid: Grid = Array.from(table.rows, () => []);
  Array.from(table.rows).forEach((row, top) => {
    let left = 0;
    for (const cell of row.cells) {
      while (grid[top][left]) left += 1;
      for (let y = top; y < Math.min(top + cell.rowSpan, grid.length); y += 1) {
        for (let x = left; x < left + cell.colSpan; x += 1) grid[y][x] = cell;
      }
      left += cell.colSpan;
    }
  });
  return grid;
}

const widthOf = (grid: Grid) => Math.max(0, ...grid.map((row) => row.length));

function newCell(tag: 'td' | 'th' = 'td'): Cell {
  const cell = document.createElement(tag);
  cell.innerHTML = '<br>';
  return cell;
}

/** Puts a cell into a row at its column, between the cells that begin there. */
function placeCell(table: HTMLTableElement, grid: Grid, top: number, left: number, cell: Cell) {
  const next = grid[top].find((other, x) => x > left && other?.parentElement === table.rows[top] && other !== cell);
  if (next) next.before(cell);
  else table.rows[top].append(cell);
}

/** Smallest rectangle around the cells: a joined cell gets into it as a whole. */
export function boxOf(table: HTMLTableElement, cells: Cell[]): CellBox {
  const grid = gridOf(table);
  const wanted = new Set<Cell | undefined>(cells);
  let box: CellBox = { top: Infinity, left: Infinity, bottom: -1, right: -1 };
  for (let size = -1; size !== wanted.size;) {
    size = wanted.size;
    grid.forEach((row, y) =>
      row.forEach((cell, x) => {
        if (!cell || !wanted.has(cell)) return;
        box = {
          top: Math.min(box.top, y),
          left: Math.min(box.left, x),
          bottom: Math.max(box.bottom, y),
          right: Math.max(box.right, x),
        };
      }),
    );
    cellsIn(table, box).forEach((cell) => wanted.add(cell));
  }
  return box;
}

export function cellsIn(table: HTMLTableElement, { top, left, bottom, right }: CellBox): Cell[] {
  const cells = gridOf(table)
    .slice(top, bottom + 1)
    .flatMap((row) => row.slice(left, right + 1));
  return [...new Set(cells)].filter((cell) => cell !== undefined);
}

/** The same box stretched to whole rows, whole columns or the whole table. */
export function stretch(table: HTMLTableElement, box: CellBox, kind: 'row' | 'column' | 'table'): CellBox {
  const grid = gridOf(table);
  return {
    top: kind === 'row' ? box.top : 0,
    bottom: kind === 'row' ? box.bottom : grid.length - 1,
    left: kind === 'column' ? box.left : 0,
    right: kind === 'column' ? box.right : widthOf(grid) - 1,
  };
}

export function createTable(rows: number, columns: number): HTMLTableElement {
  const table = document.createElement('table');
  table.border = '1';
  // The text goes to the site as it is, so the table brings its own look
  table.style.cssText = 'width: 100%; border-collapse: collapse';
  const body = table.createTBody();
  for (let y = 0; y < rows; y += 1) {
    const row = body.insertRow();
    for (let x = 0; x < columns; x += 1) row.append(newCell());
  }
  return table;
}

/** New row before the row with this number. */
export function insertRow(table: HTMLTableElement, at: number) {
  const grid = gridOf(table);
  const row = document.createElement('tr');
  let last: Cell | undefined;
  for (let x = 0; x < widthOf(grid); x += 1) {
    const above = grid[at - 1]?.[x];
    if (above && above === grid[at]?.[x]) {
      // A joined cell goes through this place: it becomes higher
      if (above !== last) above.rowSpan += 1;
      last = above;
    } else row.append(newCell());
  }
  if (table.rows[at]) table.rows[at].before(row);
  else (table.rows[at - 1]?.parentElement ?? table).append(row);
}

/** New column before the column with this number. */
export function insertColumn(table: HTMLTableElement, at: number) {
  const grid = gridOf(table);
  const wider = new Set<Cell>();
  grid.forEach((row, y) => {
    const before = row[at - 1];
    const after = row[at];
    if (before && before === after) wider.add(before);
    else placeCell(table, grid, y, at - 1, newCell((before ?? after)?.tagName === 'TH' ? 'th' : 'td'));
  });
  wider.forEach((cell) => (cell.colSpan += 1));
}

export function removeRows(table: HTMLTableElement, { top, bottom }: CellBox) {
  for (let y = bottom; y >= top; y -= 1) {
    const grid = gridOf(table);
    new Set(grid[y]).forEach((cell) => {
      if (!cell || cell.rowSpan === 1) return;
      cell.rowSpan -= 1;
      // The joined cell began in this row: it moves to the next one
      if (cell.parentElement === table.rows[y] && grid[y + 1]) {
        placeCell(table, grid, y + 1, grid[y].lastIndexOf(cell), cell);
      }
    });
    table.rows[y].remove();
  }
  if (!table.rows.length) table.remove();
}

export function removeColumns(table: HTMLTableElement, { left, right }: CellBox) {
  for (let x = right; x >= left; x -= 1) {
    new Set(gridOf(table).map((row) => row[x])).forEach((cell) => {
      if (!cell) return;
      if (cell.colSpan > 1) cell.colSpan -= 1;
      else cell.remove();
    });
  }
  if (!table.querySelector('td, th')) table.remove();
}

const isEmpty = (cell: Cell) => !cell.textContent?.trim() && !cell.querySelector('img, video, iframe, table');

/** Joins the cells of a box, their texts stand one under another. Returns the joined cell. */
export function mergeCells(table: HTMLTableElement, box: CellBox): Cell {
  const [first, ...others] = cellsIn(table, box);
  const texts = [first, ...others].filter((cell) => !isEmpty(cell)).map((cell) => cell.innerHTML);
  first.innerHTML = texts.join('<br>') || '<br>';
  others.forEach((cell) => cell.remove());
  first.colSpan = box.right - box.left + 1;
  first.rowSpan = box.bottom - box.top + 1;
  return first;
}

export const isJoined = (cell: Cell) => cell.colSpan > 1 || cell.rowSpan > 1;

/** A joined cell becomes separate cells again, the text stays in the first one. */
export function splitCell(table: HTMLTableElement, cell: Cell) {
  const { top, left, bottom, right } = boxOf(table, [cell]);
  const tag = cell.tagName === 'TH' ? 'th' : 'td';
  cell.colSpan = 1;
  cell.rowSpan = 1;
  for (let y = top; y <= bottom; y += 1) {
    for (let x = left; x <= right; x += 1) {
      if (y !== top || x !== left) placeCell(table, gridOf(table), y, x - 1, newCell(tag));
    }
  }
}

export const hasHeader = (table: HTMLTableElement) =>
  Boolean(table.rows[0]?.cells.length) && [...table.rows[0].cells].every((cell) => cell.tagName === 'TH');

/** The first row becomes the header or usual cells again. */
export function toggleHeader(table: HTMLTableElement) {
  const tag = hasHeader(table) ? 'td' : 'th';
  for (const cell of [...table.rows[0].cells]) {
    const next = document.createElement(tag);
    for (const { name, value } of cell.attributes) next.setAttribute(name, value);
    next.append(...cell.childNodes);
    cell.replaceWith(next);
  }
}
