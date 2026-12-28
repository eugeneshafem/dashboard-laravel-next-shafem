'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { CommentsCard } from '@/components/sections/comments/CommentsCard';
import { Badge } from '@/components/ui/Badge';
import { BottomBar } from '@/components/ui/BottomBar';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { IconButton } from '@/components/ui/IconButton';
import { RecordHead } from '@/components/ui/RecordHead';
import { useToast } from '@/components/ui/Toasts';
import { TEXT } from '@/config/texts';
import type { DeliveryOptions } from '@/lib/api/orders';
import { formatDay, formatTime, toMoment } from '@/lib/dates';
import { formatPrice } from '@/lib/format';
import { pageCrumbs } from '@/lib/menu';
import { toStatusOptions } from '@/lib/orderOptions';
import { isEmail } from '@/lib/validate';
import type { Order, Product } from '@/types/orders';
import type { Status } from '@/types/statuses';
import { AddProductWindow } from './AddProductWindow';
import { OrderBuyerCard, OrderDeliveryCard, OrderParcelCard, type BuyerErrors } from './OrderDetailsCards';
import { OrderItemsCard } from './OrderItemsCard';
import { OrderAboutCard, OrderHistoryCard, OrderPaymentCard, OrderStatusCard } from './OrderSideCards';

type OrderEditorProps = {
  initialOrder: Order;
  statuses: Status[];
  paymentStatuses: Status[];
  products: Product[];
  delivery: DeliveryOptions;
  /** Author of new comments and history events. */
  userName: string;
};

type Errors = BuyerErrors & { address?: string };
type Confirm = 'order' | 'ttn' | 'refund';

const SAVED = 'Зміни збережено';

function validate({ buyer, delivery }: Order): Errors {
  const errors: Errors = {};
  if (!buyer.name.trim()) errors.name = 'Вкажіть ім’я та прізвище';
  if (buyer.phone.replace(/\D/g, '').length < 12) errors.phone = 'Вкажіть телефон повністю';
  if (buyer.email && !isEmail(buyer.email)) errors.email = 'Перевірте e-mail';
  if (!delivery.address.trim()) errors.address = 'Заповніть це поле';
  return errors;
}

/** Order page: the same screen shows the order and edits it. */
export function OrderEditor({
  initialOrder,
  statuses,
  paymentStatuses,
  products,
  delivery,
  userName,
}: OrderEditorProps) {
  const router = useRouter();
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API.
  const [saved, setSaved] = useState(initialOrder);
  const [order, setOrder] = useState(initialOrder);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [isNotified, setIsNotified] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  const isPaid = Boolean(order.payment.paidAt);
  const canEditAll = isEditing && !isPaid;
  const statusOptions = toStatusOptions(statuses);
  const statusName = (code: string) => statusOptions.find((option) => option.value === code)?.label ?? '';
  const paymentBadge = toStatusOptions(paymentStatuses).find((option) => option.value === order.payment.state);

  /** Changes a field; it is kept after «Зберегти». */
  const edit = (values: Partial<Order>) => setOrder((prev) => ({ ...prev, ...values }));

  /** Changes the order at once: TTN, payment, comments. */
  function apply(patch: (order: Order) => Partial<Order>, event?: string) {
    const at = toMoment(new Date());
    const next = (prev: Order): Order => ({
      ...prev,
      ...patch(prev),
      history: event ? [{ id: `${at}-${event}`, title: event, at, author: userName }, ...prev.history] : prev.history,
    });
    setOrder(next);
    setSaved(next);
  }

  function save() {
    const found = isEditing ? validate(order) : {};
    setErrors(found);
    if (Object.keys(found).length || !order.items.length) {
      showToast('Перевірте поля з помилками', { tone: 'error' });
      return;
    }
    const at = toMoment(new Date());
    const isStatusChanged = order.status !== saved.status;
    const title = `Статус: ${statusName(saved.status)} → ${statusName(order.status)}`;
    const next = isStatusChanged
      ? { ...order, history: [{ id: `${at}-status`, title, at, author: userName }, ...order.history] }
      : order;
    setOrder(next);
    setSaved(next);
    setIsEditing(false);
    showToast(SAVED);
  }

  function cancel() {
    setOrder(saved);
    setErrors({});
    setIsEditing(false);
  }

  function addProducts(added: Product[]) {
    const items = [...order.items, ...added.map((product) => ({ ...product, count: 1 }))];
    changeItems(items);
  }
  const changeItems = (items: Order['items']) =>
    edit({ items, total: items.reduce((sum, item) => sum + item.price * item.count, 0) });

  const actions = (
    <>
      <Button variant="secondary" icon="print" onClick={() => window.print()}>
        Друк
      </Button>
      {isEditing ? (
        <Button variant="secondary" onClick={cancel}>
          {TEXT.cancel}
        </Button>
      ) : (
        <>
          {!isPaid && (
            <Button variant="danger" icon="trash" onClick={() => setConfirm('order')}>
              {TEXT.remove}
            </Button>
          )}
          <Button variant="soft" icon="pencil" onClick={() => setIsEditing(true)}>
            Редагувати замовлення
          </Button>
        </>
      )}
      <Button onClick={save}>{TEXT.save}</Button>
    </>
  );

  const confirms = {
    order: {
      title: `Видалити замовлення №${order.id}?`,
      text: 'Відновити його буде неможливо.',
      confirmLabel: TEXT.remove,
      onConfirm: () => {
        showToast('Замовлення видалено');
        router.push('/orders');
      },
    },
    // STUB: the windows below are not in the design, the wording is ours
    ttn: {
      title: 'Видалити ТТН?',
      text: 'Її буде видалено і в Новій пошті.\nСаме замовлення залишиться.',
      confirmLabel: 'Видалити ТТН',
      onConfirm: () => {
        apply(() => ({ ttn: undefined }), 'ТТН видалено');
        showToast('ТТН видалено');
      },
    },
    refund: {
      title: 'Повернути кошти?',
      text: `Покупець отримає ${formatPrice(order.total)}.`,
      confirmLabel: 'Повернути кошти',
      onConfirm: () => {
        apply((prev) => ({ payment: { ...prev.payment, state: 'refunded' } }), 'Кошти повернено');
        showToast('Кошти повернено');
      },
    },
  };
  const confirmed = confirm ? confirms[confirm] : undefined;

  return (
    <>
      <RecordHead
        isSticky
        crumbs={pageCrumbs('/orders', `№${order.id}`)}
        backHref="/orders"
        title={`Замовлення №${order.id}`}
        badges={
          <>
            {paymentBadge && (
              <Badge colors={paymentBadge.colors} className="max-lg:h-[23px] max-lg:text-12.5">
                {paymentBadge.label}
              </Badge>
            )}
            {order.buyerComment && (
              <Badge tone="draft" className="gap-1.5 max-lg:h-[25px] max-lg:text-12.5">
                <Icon name="comment" size={13} className="max-lg:hidden" />Є коментар
              </Badge>
            )}
          </>
        }
        meta={[formatDay(order.createdAt), formatTime(order.createdAt)]}
        actions={actions}
        mobileActions={
          <>
            <IconButton
              icon="print"
              iconSize={18}
              label="Друк"
              onClick={() => window.print()}
              className="max-lg:!size-10"
            />
            {!isPaid && (
              <IconButton
                icon="trash"
                iconSize={18}
                tone="danger"
                label={TEXT.remove}
                onClick={() => setConfirm('order')}
                className="max-lg:!size-10"
              />
            )}
          </>
        }
      />
      {isEditing && isPaid && (
        <p className="flex items-center gap-2.5 rounded-10 bg-surface-switch px-4 py-3 font-medium leading-[18px] text-ink-medium">
          <Icon name="lock" />
          Замовлення оплачено, тому товари, ціни й дані покупця змінити не можна. Доступні доставка, коментар і статус.
        </p>
      )}

      {/* On a phone both columns become one list with its own order of cards */}
      <div className="order-page flex gap-5 max-lg:flex-col max-lg:gap-3.5">
        <div className="flex min-w-0 grow flex-col gap-5 max-lg:contents">
          <OrderItemsCard
            items={order.items}
            total={order.total}
            deliveryPrice={order.delivery.method === delivery.methods[2] ? 'безкоштовно' : 'за тарифом НП'}
            isEditing={canEditAll}
            onChange={changeItems}
            onAdd={() => setIsAdding(true)}
            className="max-lg:order-3"
          />
          <div className="grid grid-cols-2 gap-5 max-lg:contents">
            <OrderBuyerCard
              buyer={order.buyer}
              errors={errors}
              isEditing={canEditAll}
              onChange={(values) => edit({ buyer: { ...order.buyer, ...values } })}
              className="max-lg:order-5"
            />
            <OrderDeliveryCard
              delivery={order.delivery}
              options={delivery}
              error={errors.address}
              isEditing={isEditing}
              onChange={(values) => edit({ delivery: { ...order.delivery, ...values } })}
              className="max-lg:order-6"
            />
          </div>
          <OrderParcelCard
            order={order}
            isEditing={isEditing}
            onChange={(values) => edit({ parcel: { ...order.parcel, ...values } })}
            onCreateTtn={() => {
              apply(() => ({ ttn: { number: `204500000${order.id}`, state: 'created' } }), 'ТТН створено');
              showToast('ТТН створено');
            }}
            onRemoveTtn={() => setConfirm('ttn')}
            onSticker={() => showToast('Наклейки готуються до завантаження')}
            className="max-lg:order-7"
          />
        </div>
        <div className="flex w-[320px] shrink-0 flex-col gap-5 xl:w-[400px] max-lg:contents">
          <OrderStatusCard
            options={statusOptions}
            value={order.status}
            onChange={(status) => edit({ status })}
            isNotified={isNotified}
            onNotify={setIsNotified}
            className="max-lg:order-1"
          />
          <CommentsCard
            comments={order.comments}
            buyerComment={order.buyerComment}
            note="Коментарі менеджерів, покупець їх не бачить"
            onAdd={(text) =>
              apply((prev) => {
                const at = toMoment(new Date());
                return { comments: [...prev.comments, { id: String(Date.now()), author: userName, text, at }] };
              })
            }
            className="max-lg:order-2"
          />
          <OrderPaymentCard
            order={order}
            methods={delivery.payments}
            isEditing={canEditAll}
            onMethod={(method) => edit({ payment: { state: order.payment.state, method } })}
            onSendLink={() => {
              apply(() => ({}), 'Надіслано посилання на оплату');
              showToast('Посилання на оплату надіслано');
            }}
            onMarkPaid={() => {
              apply(
                (prev) => ({ payment: { ...prev.payment, state: 'paid', paidAt: toMoment(new Date()) } }),
                'Позначено як оплачене',
              );
            }}
            onRefund={() => setConfirm('refund')}
            className="max-lg:order-4"
          />
          <OrderAboutCard order={order} className="max-lg:order-8" />
          <OrderHistoryCard events={order.history} className="max-lg:order-9" />
        </div>
      </div>

      <BottomBar>
        {isEditing ? (
          <Button variant="secondary" onClick={cancel} className="flex-1">
            {TEXT.cancel}
          </Button>
        ) : (
          <Button variant="soft" onClick={() => setIsEditing(true)} className="flex-1">
            Редагувати
          </Button>
        )}
        <Button onClick={save} className="flex-1">
          {TEXT.save}
        </Button>
      </BottomBar>

      <AddProductWindow
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        products={products}
        usedIds={order.items.map((item) => item.id)}
        onDone={addProducts}
      />
      <ConfirmModal
        isOpen={Boolean(confirmed)}
        onClose={() => setConfirm(null)}
        title={confirmed?.title ?? ''}
        text={confirmed?.text}
        confirmLabel={confirmed?.confirmLabel}
        icon={confirm === 'refund' ? 'refund' : 'trash'}
        onConfirm={() => {
          confirmed?.onConfirm();
          setConfirm(null);
        }}
      />
    </>
  );
}
