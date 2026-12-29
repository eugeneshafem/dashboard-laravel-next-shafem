import { RecipientsForm } from '@/components/sections/notifications/RecipientsForm';
import { getOrderRecipients } from '@/lib/api/notifications';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

const HREF = '/orders/notifications';

export const metadata = menuMetadata(HREF);

export default async function OrderNotificationsPage() {
  return (
    <RecipientsForm
      crumbs={pageCrumbs(HREF)}
      title="Сповіщення про замовлення"
      text="Кому повідомляти про нові замовлення та зміни в доставці."
      initialRecipients={await getOrderRecipients()}
    />
  );
}
