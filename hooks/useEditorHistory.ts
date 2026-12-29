'use client';

import { useRef } from 'react';

/** Place of the cursor as numbers: it survives a new innerHTML. */
type Caret = { path: number[]; offset: number };
type Step = { html: string; caret?: Caret };

const LIMIT = 100;
/** Letters typed one after another are one step, ms. */
const TYPING = 700;

function readCaret(area: HTMLElement): Caret | undefined {
  const selection = window.getSelection();
  if (!selection?.focusNode || !area.contains(selection.focusNode)) return undefined;
  const path: number[] = [];
  for (let node: Node = selection.focusNode; node !== area; node = node.parentNode!) {
    path.unshift([...node.parentNode!.childNodes].indexOf(node as ChildNode));
  }
  return { path, offset: selection.focusOffset };
}

export function restoreCaret(area: HTMLElement, caret?: Caret) {
  if (!caret) return;
  let node: Node = area;
  for (const index of caret.path) node = node.childNodes[index] ?? node;
  const length = node.nodeType === Node.TEXT_NODE ? (node.textContent?.length ?? 0) : node.childNodes.length;
  window.getSelection()?.collapse(node, Math.min(caret.offset, length));
}

/** Own «Назад» and «Вперед»: the browser history does not know about tables and video blocks. */
export function useEditorHistory() {
  const steps = useRef<Step[]>([]);
  const index = useRef(-1);
  const typedAt = useRef(0);

  return {
    /** The text was replaced from outside: another language, the «Код» tab. */
    reset(html: string) {
      steps.current = [{ html }];
      index.current = 0;
      typedAt.current = 0;
    },
    save(area: HTMLElement, html: string, isTyping: boolean) {
      const current = steps.current[index.current];
      const caret = readCaret(area);
      if (current?.html === html) return;
      const now = Date.now();
      const isSameStep = isTyping && now - typedAt.current < TYPING && index.current > 0;
      typedAt.current = isTyping ? now : 0;
      if (current && !isSameStep && !current.caret) current.caret = caret;
      const kept = steps.current.slice(0, isSameStep ? index.current : index.current + 1);
      steps.current = [...kept, { html, caret }].slice(-LIMIT);
      index.current = steps.current.length - 1;
    },
    move(shift: -1 | 1): Step | undefined {
      const step = steps.current[index.current + shift];
      if (!step) return undefined;
      index.current += shift;
      typedAt.current = 0;
      return step;
    },
  };
}
