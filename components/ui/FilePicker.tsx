'use client';

import { useState, type ReactNode } from 'react';

type FilePickerProps = {
  /** Allowed kinds of files: image/png… */
  types: string[];
  onPick: (files: File[]) => void;
  isMultiple?: boolean;
  /** Draws the button that opens the window with files. */
  children: (open: () => void) => ReactNode;
};

/** Hidden file field with any button. Files of other kinds are skipped. */
export function FilePicker({ types, onPick, isMultiple, children }: FilePickerProps) {
  // State, not a ref: the button is drawn by the parent during the render
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  return (
    <>
      <input
        ref={setInput}
        type="file"
        multiple={isMultiple}
        accept={types.join(',')}
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])].filter(({ type }) => types.includes(type));
          if (files.length) onPick(files);
          event.target.value = '';
        }}
      />
      {children(() => input?.click())}
    </>
  );
}
