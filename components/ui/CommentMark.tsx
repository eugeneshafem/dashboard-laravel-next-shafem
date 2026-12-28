import { Icon } from '@/components/icons/Icon';
import { Tooltip } from './Tooltip';

/** Yellow mark next to the name of a record that has a comment. */
export function CommentMark() {
  return (
    <Tooltip text="Є коментар">
      <span
        role="img"
        aria-label="Є коментар"
        className="comment-mark flex size-5 items-center justify-center rounded-5 border border-draft-line bg-draft-bg text-draft max-lg:size-[26px] max-lg:rounded-6 max-lg:[&>svg]:size-3.5"
      >
        <Icon name="comment" />
      </span>
    </Tooltip>
  );
}
