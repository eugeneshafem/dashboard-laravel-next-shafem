'use client';

import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { Card } from '@/components/ui/Card';
import { FIELD_BOX, FIELD_TEXT } from '@/components/ui/Field';
import { formatMoment } from '@/lib/dates';
import type { ManagerComment } from '@/types/orders';

type CommentsCardProps = {
  comments: ManagerComment[];
  /** Who sees the comments. */
  note: string;
  onAdd: (text: string) => void;
  /** Comment of the buyer, shown first. */
  buyerComment?: string;
  className?: string;
};

/** Comments of the managers with a field for a new one. */
export function CommentsCard({ comments, note, onAdd, buyerComment, className }: CommentsCardProps) {
  const [text, setText] = useState('');
  return (
    <Card title="Коментарі" className={className}>
      {buyerComment && (
        <div className="flex gap-2.5 rounded-9 border border-draft-line bg-draft-bg px-3.5 py-3">
          <Icon name="comment" size={17} stroke={1.345} className="text-draft" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-12 font-semibold leading-[18px] text-draft max-lg:text-13">Коментар покупця</p>
            <p className="text-13.5 font-medium leading-140 max-lg:text-14 max-lg:font-normal max-lg:leading-[17px]">
              {buyerComment}
            </p>
          </div>
        </div>
      )}
      <p className="text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13 max-lg:font-normal">{note}</p>
      <div className="-mt-2 flex flex-col gap-2 max-lg:mt-0 max-lg:gap-3.5">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="flex flex-col gap-[7px] rounded-9 border border-line p-3 max-lg:gap-1 max-lg:py-[13px]"
          >
            <p className="text-12.5 font-semibold leading-[16px] max-lg:text-14">{comment.author}</p>
            <p className="leading-140 [overflow-wrap:anywhere] max-lg:text-14 max-lg:leading-[17px]">{comment.text}</p>
            <p className="text-11.5 leading-[14px] text-ink-secondary max-lg:text-12">{formatMoment(comment.at)}</p>
          </div>
        ))}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            onAdd(text.trim());
            setText('');
          }}
          className="flex gap-2 print:hidden"
        >
          <span className={FIELD_BOX}>
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Напишіть коментар…"
              aria-label="Коментар менеджера"
              className={FIELD_TEXT}
            />
          </span>
          <button
            type="submit"
            aria-label="Надіслати коментар"
            className="fill flex size-10 shrink-0 items-center justify-center rounded-8 bg-accent text-white [--fill:theme(colors.accent.hover)] max-lg:size-11"
          >
            <Icon name="send" />
          </button>
        </form>
      </div>
    </Card>
  );
}
