// Names and colours of the customer groups, names of a customer, sorting of the list.
import type { StatusOption } from '@/components/ui/Badge';
import type { Option } from '@/components/ui/OptionList';
import type { Customer, CustomerGroup, GroupRecord } from '@/types/customers';
import { today } from './dates';
import { plural } from './format';

export const CUSTOMER_GROUPS: StatusOption<CustomerGroup>[] = [
  { value: 'retail', label: 'Роздріб', tone: 'neutral' },
  { value: 'wholesale', label: 'Опт', tone: 'accent' },
];

export const customerGroup = (group: CustomerGroup) =>
  CUSTOMER_GROUPS.find((option) => option.value === group) ?? CUSTOMER_GROUPS[0];

type Names = Pick<Customer, 'firstName' | 'lastName'>;
export const fullName = ({ firstName, lastName }: Names) => `${firstName} ${lastName}`.trim();

/** A buyer without a name is called by the e-mail or the phone. */
export const customerTitle = (customer: Names & Pick<Customer, 'email' | 'phone'>) =>
  fullName(customer) || customer.email.trim() || customer.phone.trim();

/** Sorting of the list: «key-direction». */
export const CUSTOMER_SORTS: Option[] = [
  { value: 'date-desc', label: 'Реєстрація: спочатку нові' },
  { value: 'date-asc', label: 'Реєстрація: спочатку давні' },
  { value: 'orders-desc', label: 'Замовлень: спочатку більше' },
  { value: 'orders-asc', label: 'Замовлень: спочатку менше' },
  { value: 'total-desc', label: 'Сума: спочатку більша' },
  { value: 'total-asc', label: 'Сума: спочатку менша' },
];

export const CUSTOMER_WORDS = ['покупець', 'покупці', 'покупців'] as const;

export const emptyCustomer = (): Customer => ({
  id: '',
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  company: '',
  group: 'retail',
  orders: 0,
  total: 0,
  registeredAt: today(),
  city: '',
  branch: '',
  address: '',
  comment: '',
});

export const emptyGroup = (): GroupRecord => ({ id: '', name: '', currency: 'UAH', customers: 0 });

/** Text of the window about deleting groups. */
export function groupRemoveText(groups: GroupRecord[]) {
  const count = groups.reduce((sum, { customers }) => sum + customers, 0);
  if (!count) return 'Покупців у ній немає.';
  const where = groups.length > 1 ? 'У вибраних групах' : 'У цій групі';
  return `${where} ${plural(count, CUSTOMER_WORDS)}. Після видалення призначте їм іншу групу.`;
}
