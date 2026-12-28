'use client';

import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties } from 'react';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { TEXT } from '@/config/texts';
import { cn } from '@/lib/cn';
import { isSafeUrl, sanitizeHtml } from '@/lib/sanitize';
import { Button } from './Button';
import { TextField } from './Field';
import { OptionList, PANEL, type Option } from './OptionList';
import { Popover } from './Popover';
import { Switch } from './Tabs';

type Tool = { icon: IconName; label: string; command: string; value?: string };
type UrlTool = Pick<Tool, 'icon' | 'label'>;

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
} satisfies Record<string, UrlTool>;

const TABLE_HTML = `<table border="1">${'<tr><td><br></td><td><br></td></tr>'.repeat(2)}</table><p><br></p>`;
const INSERT_TOOLS: Tool[] = [
  { icon: 'table', label: 'Таблиця', command: 'insertHTML', value: TABLE_HTML },
  { icon: 'divider', label: 'Лінія', command: 'insertHorizontalRule' },
];
const BAR = 'flex min-h-[38px] flex-wrap items-center gap-[3px] border-b border-line px-2.5 py-[5px]';
const TOOL =
  'fill relative flex size-[27px] shrink-0 items-center justify-center rounded-5 [--fill:theme(colors.surface.switch)]';

const countWords = (html: string) => {
  const text = html.replace(/<[^>]*>|&nbsp;/g, ' ').trim();
  return text ? text.split(/\s+/).length : 0;
};

const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const Separator = () => <span className="h-[18px] w-px shrink-0 bg-line-field" />;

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
  const words = countWords(value);
  const heights = { '--h': `${minHeight}px`, '--mh': `${mobileMinHeight}px` } as CSSProperties;

  // The browser owns the text while typing: it is replaced only when the value changed outside.
  useEffect(() => {
    if (mode === 'visual' && area.current && area.current.innerHTML !== value) {
      area.current.innerHTML = sanitizeHtml(value);
    }
  }, [mode, value]);

  function rememberSelection() {
    const selection = window.getSelection();
    if (!selection?.rangeCount || !area.current?.contains(selection.anchorNode)) return;
    range.current = selection.getRangeAt(0).cloneRange();
    setBlock((selection.anchorNode?.parentElement?.closest('h2, h3')?.tagName ?? 'p').toLowerCase());
  }

  function report() {
    if (area.current) onChange(area.current.innerHTML);
  }

  function run(command: string, commandValue?: string) {
    area.current?.focus();
    const selection = window.getSelection();
    if (range.current && selection) {
      selection.removeAllRanges();
      selection.addRange(range.current);
    }
    document.execCommand('styleWithCSS', false, 'true');
    document.execCommand(command, false, commandValue);
    rememberSelection();
    report();
  }

  function applySize(next: string) {
    setSize(next);
    if (!range.current || range.current.collapsed) return;
    // The browser command knows only sizes 1-7: mark the text with 7, then set the real size.
    run('fontSize', '7');
    area.current?.querySelectorAll<HTMLElement>('[style*="xxx-large"]').forEach((el) => {
      el.style.fontSize = `${next}px`;
    });
    report();
  }

  function insertUrl(kind: keyof typeof URL_TOOLS, url: string) {
    if (kind === 'link') return run('createLink', url);
    const src = escapeAttribute(url);
    run('insertHTML', kind === 'image' ? `<img src="${src}" alt="">` : `<video src="${src}" controls></video>`);
  }

  return (
    <div className={cn('rich-editor flex flex-col gap-[7px]', isFull && 'fixed inset-0 z-200 bg-white p-4')}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span id={id} className="grow text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">
          {label}
        </span>
        {mode === 'visual' && (
          <UrlPopover
            label="Додати медіа"
            onInsert={(url) => insertUrl('image', url)}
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
                className="mr-auto min-w-0 !border-0 !px-1 text-14"
              />
              <Tools tools={MOBILE_TOOLS} onRun={run} />
              <UrlToolButton tool={URL_TOOLS.link} onInsert={(url) => insertUrl('link', url)} />
              <UrlToolButton tool={URL_TOOLS.image} onInsert={(url) => insertUrl('image', url)} />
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
              <div className={BAR}>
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
              <div className={BAR}>
                <Tools tools={LIST_TOOLS} onRun={run} />
                <Separator />
                <UrlToolButton tool={URL_TOOLS.link} onInsert={(url) => insertUrl('link', url)} />
                <Tools tools={UNLINK_TOOLS} onRun={run} />
                <Separator />
                <UrlToolButton tool={URL_TOOLS.image} onInsert={(url) => insertUrl('image', url)} />
                <UrlToolButton tool={URL_TOOLS.video} onInsert={(url) => insertUrl('video', url)} />
                <Tools tools={INSERT_TOOLS} onRun={run} />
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
            <div
              ref={area}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-labelledby={id}
              onInput={report}
              onBlur={rememberSelection}
              onKeyUp={rememberSelection}
              onMouseUp={rememberSelection}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && isFull) setIsFull(false);
              }}
              data-placeholder={!words && !/<(img|video|table)/.test(value) ? placeholder : undefined}
              className={cn(
                'editor-text overflow-y-auto px-3.5 py-3 text-13 max-lg:text-16',
                isFull ? 'min-h-0 grow' : 'min-h-[--mh] lg:min-h-[--h]',
              )}
              style={heights}
            />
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

function Tools({ tools, onRun }: { tools: Tool[]; onRun: (command: string, value?: string) => void }) {
  return tools.map((tool) => (
    <button
      key={tool.label}
      type="button"
      aria-label={tool.label}
      title={tool.label}
      onClick={() => onRun(tool.command, tool.value)}
      className={TOOL}
    >
      <Icon name={tool.icon} />
    </button>
  ));
}

function ColorTool({ icon, label, onPick }: UrlTool & { onPick: (color: string) => void }) {
  return (
    <label title={label} className={TOOL}>
      <Icon name={icon} />
      <input
        type="color"
        aria-label={label}
        onChange={(event) => onPick(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}

type ToolSelectProps = {
  label: string;
  options: Option[];
  value: string;
  onSelect: (value: string) => void;
  className: string;
};

function ToolSelect({ label, options, value, onSelect, className }: ToolSelectProps) {
  const current = options.find((option) => option.value === value)?.label;
  return (
    <Popover
      label={label}
      matchWidth
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`${label}: ${current}`}
          className={cn(
            'flex h-[27px] shrink-0 items-center rounded-5 border border-line-field pl-[9px] pr-2 text-12 font-medium',
            className,
          )}
        >
          <span className="grow text-left">{current}</span>
          <Icon name="chevronDown" size={11} stroke={1.5} className="text-ink-secondary" />
        </button>
      )}
    >
      {(close) => (
        <div className={PANEL}>
          <OptionList
            options={options}
            value={value}
            onSelect={(next) => {
              close();
              onSelect(next);
            }}
          />
        </div>
      )}
    </Popover>
  );
}

function UrlToolButton({ tool, onInsert }: { tool: UrlTool; onInsert: (url: string) => void }) {
  return (
    <UrlPopover
      label={tool.label}
      onInsert={onInsert}
      trigger={(props) => (
        <button {...props} type="button" aria-label={tool.label} title={tool.label} className={TOOL}>
          <Icon name={tool.icon} />
        </button>
      )}
    />
  );
}

type UrlPopoverProps = {
  label: string;
  onInsert: (url: string) => void;
  trigger: ComponentProps<typeof Popover>['trigger'];
};

/** Small panel that asks for an address: link, picture or video. */
function UrlPopover({ label, onInsert, trigger }: UrlPopoverProps) {
  const [url, setUrl] = useState('');
  const isValid = isSafeUrl(url);
  return (
    <Popover kind="dialog" label={label} trigger={trigger}>
      {(close) => (
        <div className={cn(PANEL, 'flex w-[300px] flex-col gap-2.5 p-3.5')}>
          <TextField
            label="URL"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://"
          />
          <Button
            disabled={!isValid}
            onClick={() => {
              close();
              onInsert(url.trim());
              setUrl('');
            }}
          >
            {TEXT.apply}
          </Button>
        </div>
      )}
    </Popover>
  );
}
