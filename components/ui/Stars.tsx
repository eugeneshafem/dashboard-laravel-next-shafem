import { Icon } from '@/components/icons/Icon';
import { cn } from '@/lib/cn';

const SCALE = [1, 2, 3, 4, 5];

/** Rating of a review. */
export function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`Оцінка ${value} з 5`} className="stars inline-flex gap-0.5 align-middle">
      {SCALE.map((star) => (
        <Icon
          key={star}
          name="star"
          size={15}
          className={cn('max-lg:size-4', star <= value ? 'text-star' : 'text-star-empty')}
        />
      ))}
    </span>
  );
}

type StarsFieldProps = { label: string; value: number; onChange: (value: number) => void; error?: string };

/** Five big stars: pressing one sets the rating. The arrow keys work too. */
export function StarsField({ label, value, onChange, error }: StarsFieldProps) {
  return (
    <fieldset className="stars-field">
      <legend className="mb-2 text-12 font-medium leading-[15px] text-ink-medium max-lg:text-13">{label}</legend>
      <div className="-mx-[2.5px] flex w-fit max-lg:-mx-0.5">
        {SCALE.map((star) => (
          <label
            key={star}
            className="relative cursor-pointer rounded-4 px-[2.5px] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus max-lg:px-0.5 max-lg:before:absolute max-lg:before:-inset-y-2 max-lg:before:inset-x-0"
          >
            <input
              type="radio"
              name="rating"
              value={star}
              checked={star === value}
              onChange={() => onChange(star)}
              aria-label={`${star} з 5`}
              className="sr-only"
            />
            <Icon
              name="star"
              size={26}
              className={cn(
                'transition-colors max-lg:size-7',
                star <= value ? 'text-star' : 'text-star-empty hover:text-star',
              )}
            />
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="pt-1.5 text-12 font-medium leading-[15px] text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
