// Names and colours of the review statuses, ratings of the filter.
import type { StatusOption } from '@/components/ui/Badge';
import type { Option } from '@/components/ui/OptionList';
import type { Review, ReviewState } from '@/types/reviews';
import { today } from './dates';

export const REVIEW_STATES: (StatusOption<ReviewState> & { message: string })[] = [
  { value: 'moderation', label: 'На модерації', tone: 'new', dot: 'yellow', message: 'Відгук на модерації' },
  { value: 'approved', label: 'Схвалено', tone: 'done', dot: 'green', message: 'Відгук схвалено' },
  { value: 'rejected', label: 'Відхилено', tone: 'cancelled', dot: 'red', message: 'Відгук відхилено' },
];

export const reviewState = (state: ReviewState) =>
  REVIEW_STATES.find((option) => option.value === state) ?? REVIEW_STATES[0];

export const RATINGS: Option[] = [
  { value: '', label: 'Усі' },
  { value: '5', label: '5 зірок' },
  { value: '4', label: '4 зірки' },
  { value: '3', label: '3 зірки' },
  { value: '2', label: '2 зірки' },
  { value: '1', label: '1 зірка' },
];

export const emptyReview = (): Review => ({
  id: '',
  name: '',
  email: '',
  productId: '',
  rating: 0,
  text: '',
  photos: [],
  answer: '',
  date: today(),
  state: 'approved',
});
