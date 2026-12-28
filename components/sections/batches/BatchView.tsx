'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, StatCard } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { RecordHead } from '@/components/ui/RecordHead';
import { StateBadge } from '@/components/ui/StateBadge';
import { useToast } from '@/components/ui/Toasts';
import { BATCH_STATES } from '@/lib/batchOptions';
import { formatDay, formatTime, toIso, toMoment } from '@/lib/dates';
import { pageCrumbs } from '@/lib/menu';
import type { Batch, BatchOrder, BatchReport, BatchState } from '@/types/batches';
import { BatchOrders } from './BatchOrders';
import { BatchReports } from './BatchReports';

const LIST = '/orders/ttn-batches';
/** STUB: how long the repeated creation of TTN takes. */
const RETRY_TIME = 2000;

function stateOf(orders: BatchOrder[]): BatchState {
  const has = (state: BatchOrder['state']) => orders.some((order) => order.state === state);
  if (has('queued')) return 'forming';
  if (!has('failed')) return 'done';
  return has('created') ? 'partial' : 'failed';
}

type BatchViewProps = { initialBatch: Batch; linkedIds: string[] };

export function BatchView({ initialBatch, linkedIds }: BatchViewProps) {
  const showToast = useToast();
  // STUB: changes live until the page is reloaded. BACKEND: send them to the API and poll the progress.
  const [batch, setBatch] = useState(initialBatch);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isRemovingTtn, setIsRemovingTtn] = useState(false);
  const [removingReport, setRemovingReport] = useState<BatchReport>();

  const { id, orders, reports } = batch;
  const count = (state: BatchOrder['state']) => orders.filter((order) => order.state === state).length;
  const [created, errors, queued] = [count('created'), count('failed'), count('queued')];
  const state = stateOf(orders);
  const isForming = state === 'forming';

  const changeOrders = (patch: (order: BatchOrder) => BatchOrder) =>
    setBatch((prev) => ({ ...prev, orders: prev.orders.map(patch) }));

  function retry() {
    changeOrders((order) => (order.state === 'failed' ? { ...order, state: 'queued', error: undefined } : order));
    setIsRetrying(true);
  }

  useEffect(() => {
    if (!isRetrying) return;
    const timer = window.setTimeout(() => {
      setIsRetrying(false);
      setBatch((prev) => ({
        ...prev,
        orders: prev.orders.map((order) =>
          order.state === 'queued'
            ? {
                ...order,
                state: 'created',
                number: `204500000${order.id}`,
                parcel: 'created',
                attempts: order.attempts + 1,
                processedAt: toMoment(new Date()),
              }
            : order,
        ),
      }));
    }, RETRY_TIME);
    return () => window.clearTimeout(timer);
  }, [isRetrying]);

  function createReport(email: string) {
    const now = new Date();
    const report = { id: String(now.getTime()), file: `ttn-paket-${id}-${toIso(now)}.xlsx`, email, at: toMoment(now) };
    setBatch((prev) => ({ ...prev, reports: [report, ...prev.reports] }));
    showToast('Звіт надіслано');
  }

  const variant = isForming ? 'muted' : 'secondary';
  const files = (
    <>
      <Button
        variant={variant}
        disabled={isForming}
        icon="print"
        onClick={() => showToast('Наклейки готуються до завантаження')}
      >
        Наклейки
      </Button>
      <Button
        variant={variant}
        disabled={isForming}
        icon="registry"
        onClick={() => showToast('Реєстр готується до завантаження')}
      >
        Реєстр
      </Button>
    </>
  );

  return (
    <>
      <RecordHead
        crumbs={pageCrumbs(LIST, `№${id}`)}
        back={{ title: 'Пакети ТТН', href: LIST }}
        title={`Пакет ТТН №${id}`}
        badges={<StateBadge state={BATCH_STATES[state]} />}
        meta={[formatDay(batch.createdAt), formatTime(batch.createdAt), batch.author]}
        actions={files}
      />
      <div className="flex gap-2 lg:hidden [&>*]:flex-1">{files}</div>
      <div className="grid grid-cols-4 gap-5 max-lg:grid-cols-2 max-lg:gap-x-3 max-lg:gap-y-3.5">
        <StatCard size="sm" label="Усього ТТН" value={orders.length} />
        <StatCard size="sm" label="Створено" value={created} />
        <StatCard size="sm" label="Помилки" value={errors} isAlert={errors > 0} />
        <StatCard size="sm" label="Залишилось" value={queued} />
      </div>
      <BatchReports reports={reports} isForming={isForming} onCreate={createReport} onRemove={setRemovingReport} />

      <Card title="Формування ТТН">
        {isForming ? (
          <>
            <div className="-mt-1 flex justify-between gap-x-6 gap-y-1 leading-[18px] max-lg:mt-0 max-lg:flex-col max-lg:text-14">
              <p className="font-medium">
                Створюємо ТТН у Новій пошті: {orders.length - queued} з {orders.length}
              </p>
              <p className="text-ink-secondary">Сторінку можна закрити, процес не зупиниться</p>
            </div>
            <progress
              aria-label="Створено ТТН"
              value={orders.length - queued}
              max={orders.length}
              className="progress -mt-1 block h-2 w-full appearance-none overflow-hidden rounded-4 bg-surface-switch [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-surface-switch [&::-webkit-progress-value]:rounded-4 [&::-webkit-progress-value]:bg-accent"
            />
          </>
        ) : (
          <div className="-mt-2 flex items-center justify-between gap-6 max-lg:mt-0 max-lg:flex-col max-lg:items-stretch max-lg:gap-3.5">
            <p className="text-ink-secondary max-lg:text-14 max-lg:leading-[17px]">
              {errors > 0
                ? `${errors} ТТН не створено. Виправте дані в замовленнях і повторіть спробу.`
                : created > 0
                  ? 'Усі ТТН створено.'
                  : 'ТТН цього пакета видалено.'}
            </p>
            <div className="flex shrink-0 gap-2 max-lg:flex-col-reverse max-lg:gap-3.5">
              {created > 0 && (
                <Button variant="danger-outline" icon="trash" onClick={() => setIsRemovingTtn(true)}>
                  Видалити створені ТТН
                </Button>
              )}
              {errors > 0 && (
                <Button icon="retry" onClick={retry}>
                  Повторити невдалі
                </Button>
              )}
            </div>
          </div>
        )}
      </Card>
      <BatchOrders orders={orders} linkedIds={linkedIds} />

      <ConfirmModal
        isOpen={isRemovingTtn}
        onClose={() => setIsRemovingTtn(false)}
        title="Видалити створені ТТН?"
        text={`У пакеті створено ${created} ТТН. Їх буде видалено і в Новій пошті.\nСамі замовлення залишаться.`}
        confirmLabel="Видалити ТТН"
        onConfirm={() => {
          changeOrders((order) =>
            order.state === 'created' ? { ...order, state: 'none', number: undefined, parcel: undefined } : order,
          );
          setIsRemovingTtn(false);
          showToast('ТТН видалено');
        }}
      />
      <ConfirmModal
        isOpen={Boolean(removingReport)}
        onClose={() => setRemovingReport(undefined)}
        title="Видалити звіт?"
        text={removingReport?.file}
        onConfirm={() => {
          setBatch((prev) => ({ ...prev, reports: prev.reports.filter((report) => report !== removingReport) }));
          setRemovingReport(undefined);
          showToast('Звіт видалено');
        }}
      />
    </>
  );
}
