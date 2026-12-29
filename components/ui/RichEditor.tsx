'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { restoreCaret, useEditorHistory } from '@/hooks/useEditorHistory';
import { useTableCells } from '@/hooks/useTableCells';
import { cn } from '@/lib/cn';
import {
  createImage,
  createVideo,
  decorate,
  parseYouTube,
  REMOVE_VIDEO,
  SELECTED,
  serialize,
  VIDEO_TYPES,
} from '@/lib/editorMedia';
import * as tables from '@/lib/editorTable';
import { sanitizeHtml } from '@/lib/sanitize';
import { Button } from './Button';
import { ColorTool, Separator, TOOL, TOOL_BAR, Tools, ToolSelect, type Tool } from './editor/EditorTools';
import { TableBar, type TableAction } from './editor/TableBar';
import { TablePicker } from './editor/TablePicker';
import { UrlPopover, type UrlKind } from './editor/UrlPopover';
import { IconButton } from './IconButton';
import type { Option } from './OptionList';
import { PHOTO_TYPES } from './PhotoField';
import { Switch } from './Tabs';

const BLOCKS: Option[] = [
  { value: 'p', label: 'Абзац' },
  { value: 'h2', label: 'Заголовок 2' },
  { value: 'h3', label: 'Заголовок 3' },
];
const FONTS: Option[] = [{ value: 'Montserrat', label: 'Montserrat' }];
const SIZES: Option[] = ['12', '13', '14', '16', '18', '24'].map((size) => ({ value: size, label: size }));

const STYLE_TOOLS: Tool[] = [
  { icon: 'bold', label: 'Жирний', command: 'bold' },
  { icon: 'italic', label: 'Курсив', command: 'italic' },
  { icon: 'underline', label: 'Підкреслений', command: 'underline' },
  { icon: 'strike', label: 'Закреслений', command: 'strikeThrough' },
];
const ALIGN_TOOLS: Tool[] = [
  { icon: 'alignLeft', label: 'Ліворуч', command: 'justifyLeft' },
  { icon: 'alignCenter', label: 'По центру', command: 'justifyCenter' },
  { icon: 'alignRight', label: 'Праворуч', command: 'justifyRight' },
  { icon: 'alignJustify', label: 'По ширині', command: 'justifyFull' },
];
const HISTORY_TOOLS: Tool[] = [
  { icon: 'undo', label: 'Назад', command: 'undo' },
  { icon: 'redo', label: 'Вперед', command: 'redo' },
];
const LIST_TOOLS: Tool[] = [
  { icon: 'listBullet', label: 'Маркований список', command: 'insertUnorderedList' },
  { icon: 'listNumber', label: 'Нумерований список', command: 'insertOrderedList' },
  { icon: 'outdent', label: 'Зменшити відступ', command: 'outdent' },
  { icon: 'indent', label: 'Збільшити відступ', command: 'indent' },
  { icon: 'quote', label: 'Цитата', command: 'formatBlock', value: 'blockquote' },
];

const UNLINK_TOOLS: Tool[] = [{ icon: 'unlink', label: 'Прибрати посилання', command: 'unlink' }];
const CLEAR_TOOLS: Tool[] = [{ icon: 'eraser', label: 'Прибрати форматування', command: 'removeFormat' }];
const MOBILE_TOOLS = [...STYLE_TOOLS.slice(0, 3), LIST_TOOLS[0]];
const URL_TOOLS = {
  link: { icon: 'linkEditor', label: 'Посилання' },
  image: { icon: 'imageEditor', label: 'Зображення' },
  video: { icon: 'video', label: 'Відео' },
} satisfies Partial<Record<UrlKind, { icon: IconName; label: string }>>;

/** Address of a video file, not of a picture. */
const VIDEO_FILE = /\.(mp4|webm|mov|m4v)([?#]|$)/i;

const countWords = (html: string) => {
  const text = html.replace(/<[^>]*>|&nbsp;/g, ' ').trim();
  return text ? text.split(/\s+/).length : 0;
};

type RichEditorProps = {
  label: string;
  /** HTML */
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  /** Height of the text on a phone. */
  mobileMinHeight?: number;
};

/** Text editor with the «Візуально» and «Код» tabs. Uses the browser editing commands, no extra library. */
export function RichEditor({
  label,
  value,
  onChange,
  placeholder,
  minHeight = 320,
  mobileMinHeight = 306,
}: RichEditorProps) {
  const id = useId();
  const area = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const [mode, setMode] = useState<'visual' | 'code'>('visual');
  const [block, setBlock] = useState('p');
  const [size, setSize] = useState('14');
  const [isFull, setIsFull] = useState(false);
  /** A phone shows only the main tools until «…» is pressed. */
  const [hasAllTools, setHasAllTools] = useState(false);
  /** Pressed picture: its delete button stands over the corner. */
  const [image, setImage] = useState<{ top: number; left: number } | null>(null);
  const history = useEditorHistory();
  const cells = useTableCells(area);
  const words = countWords(value);
  const heights = { '--h': `${minHeight}px`, '--mh': `${mobileMinHeight}px` } as CSSProperties;

  function show(html: string) {
    if (!area.current) return;
    area.current.innerHTML = sanitizeHtml(html);
    decorate(area.current);
    range.current = null;
    setImage(null);
    cells.choose(null);
  }

  // The browser owns the text while typing: it is replaced only when the value changed outside.
  useEffect(() => {
    if (mode === 'visual' && area.current && serialize(area.current) !== value) {
      show(value);
      history.reset(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new text matters
  }, [mode, value]);

  function chooseImage(target: HTMLImageElement | null) {
    area.current?.querySelectorAll(`img[${SELECTED}]`).forEach((item) => item.removeAttribute(SELECTED));
    if (!target) return setImage(null);
    target.setAttribute(SELECTED, '');
    const frame = area.current!.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    setImage({ top: Math.max(box.top - frame.top, 0) + 8, left: box.right - frame.left - 8 });
  }

  function rememberSelection() {
    const selection = window.getSelection();
    if (!selection?.rangeCount || !area.current?.contains(selection.anchorNode)) return;
    range.current = selection.getRangeAt(0).cloneRange();
    setBlock((selection.anchorNode?.parentElement?.closest('h2, h3')?.tagName ?? 'p').toLowerCase());
    cells.follow(selection.anchorNode);
  }

  function report(isTyping = false) {
    if (!area.current) return;
    const html = serialize(area.current);
    history.save(area.current, html, isTyping);
    onChange(html);
  }

  /** Cursor returns to its place. The text was not touched yet: to its end. */
  function restoreSelection() {
    area.current?.focus();
    const selection = window.getSelection();
    if (!area.current || !selection) return;
    if (!range.current || !area.current.contains(range.current.startContainer)) {
      range.current = document.createRange();
      range.current.selectNodeContents(area.current);
      range.current.collapse(false);
    }
    selection.removeAllRanges();
    selection.addRange(range.current);
  }

  function goHistory(shift: -1 | 1) {
    const step = history.move(shift);
    if (!step || !area.current) return;
    show(step.html);
    area.current.focus();
    restoreCaret(area.current, step.caret);
    rememberSelection();
    onChange(serialize(area.current));
  }

  function run(command: string, commandValue?: string) {
    if (command === 'undo' || command === 'redo') return goHistory(command === 'undo' ? -1 : 1);
    chooseImage(null);
    restoreSelection();
    const selection = window.getSelection();
    const chosen = cells.chosen();
    document.execCommand('styleWithCSS', false, 'true');
    if (chosen.length > 1) {
      // Several cells: the command goes through each of them
      chosen.forEach((cell) => {
        selection?.selectAllChildren(cell);
        document.execCommand(command, false, commandValue);
      });
      selection?.collapse(chosen[0], 0);
    } else document.execCommand(command, false, commandValue);
    rememberSelection();
    report();
  }

  function applySize(next: string) {
    setSize(next);
    if (cells.chosen().length < 2 && (!range.current || range.current.collapsed)) return;
    // The browser command knows only sizes 1-7: mark the text with 7, then set the real size.
    run('fontSize', '7');
    area.current?.querySelectorAll<HTMLElement>('[style*="xxx-large"]').forEach((el) => {
      el.style.fontSize = `${next}px`;
    });
    report();
  }

  /** Table or video: after the paragraph with the cursor, with an empty line below to type further. */
  function insertBlock(node: HTMLElement, isInCell = true) {
    restoreSelection();
    const root = area.current!;
    const start = range.current!.startContainer;
    const element = start instanceof Element ? start : start.parentElement;
    const cell = isInCell ? element?.closest<HTMLElement>('td, th') : null;
    const parent = cell && root.contains(cell) ? cell : root;
    let place: Node | null = start === parent ? (parent.childNodes[range.current!.startOffset - 1] ?? null) : start;
    while (place && place.parentNode !== parent) place = place.parentNode;
    if (place) (place as ChildNode).after(node);
    else parent.prepend(node);
    const isEmptyLine =
      place && !place.textContent?.trim() && !(place as Element).querySelector?.('img, video, iframe, table');
    if (isEmptyLine && (place as Element).matches?.('p, div, br')) (place as ChildNode).remove();
    if (!node.nextSibling) {
      const line = document.createElement('p');
      line.innerHTML = '<br>';
      node.after(line);
    }
    return node;
  }

  function putCaret(node: Node) {
    window.getSelection()?.collapse(node, 0);
    rememberSelection();
  }

  function insertVideo(url: string) {
    const node = insertBlock(createVideo(url));
    decorate(area.current!);
    putCaret(node.nextSibling!);
    report();
  }

  function insertImage(url: string) {
    restoreSelection();
    const image = createImage(url);
    range.current!.deleteContents();
    range.current!.insertNode(image);
    // An empty line has a <br>: with a picture it would become one more line
    if (image.nextSibling?.nodeName === 'BR' && !image.nextSibling.nextSibling) image.nextSibling.remove();
    range.current!.setStartAfter(image);
    range.current!.collapse(true);
    restoreSelection();
    rememberSelection();
    report();
  }

  // BACKEND: upload the files and put the returned addresses into the text.
  function insertFiles(files: File[]) {
    files.forEach((file) => {
      if (PHOTO_TYPES.includes(file.type)) insertImage(URL.createObjectURL(file));
      if (VIDEO_TYPES.includes(file.type)) insertVideo(URL.createObjectURL(file));
    });
  }

  function insertUrl(kind: UrlKind, url: string) {
    if (kind === 'link') run('createLink', url);
    else if (kind === 'video' || parseYouTube(url) || (kind === 'media' && VIDEO_FILE.test(url))) insertVideo(url);
    else insertImage(url);
  }

  function insertTable(rows: number, columns: number) {
    const table = insertBlock(tables.createTable(rows, columns), false) as HTMLTableElement;
    putCaret(table.rows[0].cells[0]);
    report();
  }

  function changeTable(action: TableAction) {
    const now = cells.current();
    if (!now) return;
    const { table, box, cells: chosen } = now;
    if (action === 'choose-row') return cells.chooseBox('row');
    if (action === 'choose-column') return cells.chooseBox('column');
    if (action === 'choose-table') return cells.chooseBox('table');

    const after = table.nextSibling ?? table.parentNode!;
    if (action === 'row-above') tables.insertRow(table, box.top);
    if (action === 'row-below') tables.insertRow(table, box.bottom + 1);
    if (action === 'row-remove') tables.removeRows(table, box);
    if (action === 'column-left') tables.insertColumn(table, box.left);
    if (action === 'column-right') tables.insertColumn(table, box.right + 1);
    if (action === 'column-remove') tables.removeColumns(table, box);
    if (action === 'merge') tables.mergeCells(table, box);
    if (action === 'split') chosen.filter(tables.isJoined).forEach((cell) => tables.splitCell(table, cell));
    if (action === 'header') tables.toggleHeader(table);
    if (action === 'clear') chosen.forEach((cell) => (cell.innerHTML = '<br>'));
    if (action === 'no-color') chosen.forEach((cell) => cell.style.removeProperty('background-color'));
    if (action === 'remove') table.remove();

    // The cursor stays near: in the same cell, in its neighbour or after the deleted table
    area.current?.focus({ preventScroll: true });
    const [near] = table.isConnected
      ? [
          chosen.find((cell) => cell.isConnected),
          ...tables.cellsIn(table, { ...box, top: 0, left: 0 }).reverse(),
        ].filter((cell) => cell !== undefined)
      : [];
    const isSame = chosen.length > 1 && chosen.every((cell) => cell.isConnected) && action !== 'split';
    cells.choose(null);
    putCaret(near ?? after);
    if (isSame) cells.chooseBox(tables.boxOf(table, chosen));
    report();
  }

  function colorCells(color: string) {
    cells.chosen().forEach((cell) => (cell.style.backgroundColor = color));
    report();
  }

  /** Tab goes through the cells, after the last one comes a new row. */
  function goToCell(shift: -1 | 1) {
    const now = cells.current();
    if (!now) return;
    const all = [...now.table.querySelectorAll<HTMLElement>('td, th')];
    const index = all.indexOf(now.cells[0]) + shift;
    if (index < 0) return;
    if (!all[index]) {
      tables.insertRow(now.table, now.table.rows.length);
      report();
    }
    cells.choose(null);
    putCaret(all[index] ?? now.table.rows[now.table.rows.length - 1].cells[0]);
  }

  function removeImage() {
    area.current?.querySelector(`img[${SELECTED}]`)?.remove();
    setImage(null);
    report();
  }

  function handleKey(event: KeyboardEvent) {
    const isCommand = event.metaKey || event.ctrlKey;
    // The code of the key does not depend on the language of the keyboard
    if (isCommand && (event.code === 'KeyZ' || event.code === 'KeyY')) {
      event.preventDefault();
      return goHistory(event.code === 'KeyY' || event.shiftKey ? 1 : -1);
    }
    const isErasing = event.key === 'Backspace' || event.key === 'Delete';
    if (event.key === 'Escape' && isFull) return setIsFull(false);
    if (image && isErasing) {
      event.preventDefault();
      return removeImage();
    }
    if (event.key === 'Tab' && cells.state && !event.altKey && !isCommand) {
      event.preventDefault();
      return goToCell(event.shiftKey ? -1 : 1);
    }
    if (cells.chosen().length < 2) return;
    if (isErasing) {
      event.preventDefault();
      changeTable('clear');
    } else if (!isCommand && (event.key.length === 1 || event.key.startsWith('Arrow') || event.key === 'Enter')) {
      cells.choose(cells.chosen()[0]);
    }
  }

  function handleClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.closest(`[${REMOVE_VIDEO}]`)) {
      target.closest('figure')?.remove();
      return report();
    }
    chooseImage(target instanceof HTMLImageElement ? target : null);
    cells.onTouch(target);
  }

  function handlePaste(event: ClipboardEvent) {
    const files = [...event.clipboardData.files];
    // Word and Excel put a picture next to the text: the text is needed
    if (files.length && !event.clipboardData.types.includes('text/html')) {
      event.preventDefault();
      rememberSelection();
      return insertFiles(files);
    }
    const text = event.clipboardData.getData('text/plain').trim();
    if (parseYouTube(text) && window.getSelection()?.isCollapsed) {
      event.preventDefault();
      rememberSelection();
      insertVideo(text);
    }
  }

  function handleCopy(event: ClipboardEvent) {
    const now = cells.current();
    if (!now || now.cells.length < 2) return;
    event.preventDefault();
    const rows = [...now.table.rows]
      .map((row) => now.cells.filter((cell) => cell.parentElement === row))
      .filter((row) => row.length);
    const holder = document.createElement('div');
    const copy = tables.createTable(rows.length, 0);
    rows.forEach((row, index) => copy.rows[index].append(...row.map((cell) => cell.cloneNode(true))));
    holder.append(copy);
    event.clipboardData.setData('text/html', serialize(holder));
    event.clipboardData.setData(
      'text/plain',
      rows.map((row) => row.map((cell) => cell.innerText.trim()).join('\t')).join('\n'),
    );
  }

  const urlTool = (kind: keyof typeof URL_TOOLS) => (
    <UrlPopover
      kind={kind}
      label={URL_TOOLS[kind].label}
      onInsert={(url) => insertUrl(kind, url)}
      onFiles={insertFiles}
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={URL_TOOLS[kind].label}
          title={URL_TOOLS[kind].label}
          className={TOOL}
        >
          <Icon name={URL_TOOLS[kind].icon} />
        </button>
      )}
    />
  );

  return (
    <div className={cn('rich-editor flex flex-col gap-[7px]', isFull && 'fixed inset-0 z-200 bg-white p-4')}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span id={id} className="grow text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">
          {label}
        </span>
        {mode === 'visual' && (
          <UrlPopover
            kind="media"
            label="Додати медіа"
            onInsert={(url) => insertUrl('media', url)}
            onFiles={insertFiles}
            trigger={(props) => (
              <Button {...props} variant="secondary" size="xs" icon="image" className="max-lg:hidden">
                Додати медіа
              </Button>
            )}
          />
        )}
        <Switch
          label={label}
          size="sm"
          tabs={[
            { value: 'visual', label: 'Візуально' },
            { value: 'code', label: 'Код' },
          ]}
          value={mode}
          onChange={setMode}
        />
      </div>
      <div className={cn('field flex flex-col p-px', isFull && 'min-h-0 grow')}>
        {mode === 'visual' ? (
          <>
            <div
              role="toolbar"
              aria-label={label}
              className="flex h-11 items-center gap-1.5 border-b border-line px-2 lg:hidden"
            >
              <ToolSelect
                label="Стиль"
                options={BLOCKS}
                value={block}
                onSelect={(next) => run('formatBlock', next)}
                className="mr-auto min-w-0 !shrink !border-0 !px-1 text-14"
              />
              <Tools tools={MOBILE_TOOLS} onRun={run} />
              {urlTool('link')}
              {urlTool('image')}
              <button
                type="button"
                aria-label="Інші інструменти"
                aria-expanded={hasAllTools}
                onClick={() => setHasAllTools(!hasAllTools)}
                className={TOOL}
              >
                <Icon name="more" />
              </button>
            </div>
            <div role="toolbar" aria-label={label} className={cn(!hasAllTools && 'max-lg:hidden')}>
              <div className={TOOL_BAR}>
                <ToolSelect
                  label="Стиль"
                  options={BLOCKS}
                  value={block}
                  onSelect={(next) => run('formatBlock', next)}
                  className="w-[118px]"
                />
                <ToolSelect
                  label="Шрифт"
                  options={FONTS}
                  value={FONTS[0].value}
                  onSelect={(next) => run('fontName', next)}
                  className="w-[122px]"
                />
                <ToolSelect label="Розмір" options={SIZES} value={size} onSelect={applySize} className="w-[58px]" />
                <Separator />
                <Tools tools={STYLE_TOOLS} onRun={run} />
                <Separator />
                <ColorTool icon="textColor" label="Колір тексту" onPick={(color) => run('foreColor', color)} />
                <ColorTool icon="marker" label="Колір тла" onPick={(color) => run('hiliteColor', color)} />
                <Separator />
                <Tools tools={ALIGN_TOOLS} onRun={run} />
                <Separator />
                <Tools tools={HISTORY_TOOLS} onRun={run} />
              </div>
              <div className={TOOL_BAR}>
                <Tools tools={LIST_TOOLS} onRun={run} />
                <Separator />
                {urlTool('link')}
                <Tools tools={UNLINK_TOOLS} onRun={run} />
                <Separator />
                {urlTool('image')}
                {urlTool('video')}
                {/* CLIENT: no button of a horizontal line */}
                <TablePicker onPick={insertTable} />
                <Separator />
                <Tools tools={CLEAR_TOOLS} onRun={run} />
                <Separator />
                <button
                  type="button"
                  aria-label="На весь екран"
                  title="На весь екран"
                  aria-pressed={isFull}
                  onClick={() => setIsFull(!isFull)}
                  className={TOOL}
                >
                  <Icon name="fullscreen" />
                </button>
              </div>
            </div>
            {value.includes('<table') && (
              <TableBar
                state={cells.state}
                isPicking={cells.isPicking}
                onPicking={cells.setIsPicking}
                onAction={changeTable}
                onColor={colorCells}
              />
            )}
            <div className={cn('relative flex flex-col', isFull && 'min-h-0 grow')}>
              <div
                ref={area}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-labelledby={id}
                onInput={() => {
                  chooseImage(null);
                  report(true);
                }}
                onBlur={rememberSelection}
                onKeyUp={rememberSelection}
                onMouseUp={rememberSelection}
                onKeyDown={handleKey}
                onClick={handleClick}
                onPaste={handlePaste}
                onCopy={handleCopy}
                onScroll={() => image && chooseImage(null)}
                onDragOver={(event) => {
                  if (event.dataTransfer.types.includes('Files')) event.preventDefault();
                }}
                onDrop={(event) => {
                  if (!event.dataTransfer.files.length) return;
                  event.preventDefault();
                  insertFiles([...event.dataTransfer.files]);
                }}
                {...cells.pointerProps}
                data-many-cells={(cells.state?.count ?? 0) > 1 || undefined}
                data-placeholder={!words && !/<(img|video|table|iframe)/.test(value) ? placeholder : undefined}
                className={cn(
                  'editor-text overflow-y-auto px-3.5 py-3 text-13 max-lg:text-16',
                  isFull ? 'min-h-0 grow' : 'min-h-[--mh] lg:min-h-[--h]',
                )}
                style={heights}
              />
              {image && (
                <IconButton
                  icon="trash"
                  size="sm"
                  tone="danger"
                  label="Видалити зображення"
                  onClick={removeImage}
                  className="!absolute -translate-x-full"
                  style={image}
                />
              )}
            </div>
          </>
        ) : (
          <textarea
            aria-labelledby={id}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            spellCheck={false}
            className="grow resize-y rounded-8 bg-transparent px-3.5 py-3 font-mono text-12 leading-[21px] max-lg:text-16"
            style={{ minHeight: minHeight + 76 }}
          />
        )}
        <div className="flex h-6 shrink-0 items-center justify-between border-t border-line px-3.5 text-11 text-ink-secondary max-lg:h-8 max-lg:text-12">
          <span>Слів: {words}</span>
          <span className="max-lg:hidden">{block}</span>
        </div>
      </div>
    </div>
  );
}
