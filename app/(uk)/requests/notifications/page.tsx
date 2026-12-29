import { RecipientsForm } from '@/components/sections/notifications/RecipientsForm';
import { getRequestRecipients } from '@/lib/api/notifications';
import { menuMetadata, pageCrumbs } from '@/lib/menu';

const HREF = '/requests/notifications';

export const metadata = menuMetadata(HREF);

export default async function RequestNotificationsPage() {
  return (
    <RecipientsForm
      crumbs={pageCrumbs(HREF)}
      title="Сповіщення про заявки"
      text="Кому повідомляти про нові заявки з форм на сайті."
      initialRecipients={await getRequestRecipients()}
    />
  );
}
