import Link from 'next/link';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import type { Review } from '@/types/reviews';

/** Opened review: text, photos and the answer of the shop. Under a table row and inside a phone card. */
export function ReviewDetails({ review: { id, text, photos, answer } }: { review: Review }) {
  return (
    <div className="review-details flex items-start justify-between gap-6 px-5 pb-[18px] pt-4 max-lg:flex-col max-lg:items-stretch max-lg:gap-3 max-lg:border-t max-lg:border-line max-lg:px-0 max-lg:py-3">
      <div className="flex min-w-0 max-w-[950px] flex-col gap-3">
        <p className="leading-[21px] max-lg:text-14 max-lg:leading-[17px]">{text}</p>
        <div className="flex flex-wrap gap-2">
          {(photos.length ? photos : [undefined]).map((photo, index) => (
            <ProductPhoto key={photo ?? index} photo={photo} size={64} className="!rounded-8" />
          ))}
        </div>
      </div>
      <div className="flex w-[300px] shrink-0 flex-col gap-[7px] rounded-10 border border-line bg-white px-3.5 py-[13px] text-12.5 leading-[16px] xl:w-[360px] max-lg:w-full max-lg:gap-1.5 max-lg:px-3 max-lg:py-3 max-lg:text-13">
        <h3 className="font-semibold max-lg:text-14 max-lg:leading-[17px]">Відповідь магазину</h3>
        <p className={answer ? 'text-ink' : 'text-ink-secondary'}>{answer || 'Відповіді ще немає.'}</p>
        <Link
          href={`/products/reviews/${id}#answer`}
          className="self-start font-semibold text-accent-text transition-colors hover:text-accent max-lg:text-14 max-lg:leading-[17px]"
        >
          {answer ? 'Змінити' : 'Відповісти'}
        </Link>
      </div>
    </div>
  );
}
