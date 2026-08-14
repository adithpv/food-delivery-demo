import { useLocation, useParams, Link } from 'react-router-dom';
import type { Order } from '../types/api';
import { formatMoney, formatOrderId } from '../lib/format';
import { useOrder } from '../hooks/useOrder';

export function ConfirmationPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const initial = (location.state as { order?: Order } | null)?.order;
  const order = useOrder(id, initial);
  if (order.isPending) return <LoadingOrder />;
  if (order.isError || !order.data)
    return <OrderError retry={() => void order.refetch()} />;
  return (
    <section className="page py-12 lg:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-sage text-3xl text-white">
          ✓
        </span>
        <p className="eyebrow mt-6">Order #{formatOrderId(order.data.id)}</p>
        <h1 className="mt-3 font-display text-5xl">You’re all set.</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-ink/60">
          We’ve received your order and the kitchen is getting ready. Follow
          every step as it happens.
        </p>
      </div>
      <div className="card mx-auto mt-10 max-w-3xl p-6 sm:p-8">
        <div className="flex justify-between border-b border-ink/10 pb-5">
          <h2 className="font-display text-2xl">Order details</h2>
          <b className="text-tomato">{formatMoney(order.data.totalAmount)}</b>
        </div>
        <div className="my-5 space-y-3">
          {order.data.items.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span>
                <b>{item.quantity}×</b> {item.name}
              </span>
              <span>{formatMoney(item.subtotal)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-ink/10 pt-5 text-sm text-ink/60">
          <p>
            <b className="text-ink">Delivering to:</b>{' '}
            {order.data.deliveryAddress}
          </p>
        </div>
        <Link
          to={`/orders/${order.data.id}`}
          className="button-primary mt-6 block text-center"
        >
          Track your order →
        </Link>
      </div>
    </section>
  );
}

export function LoadingOrder() {
  return (
    <section className="page py-20">
      <div
        className="card mx-auto h-96 max-w-3xl animate-pulse bg-white/60"
        aria-label="Loading order"
      />
    </section>
  );
}
export function OrderError({ retry }: { retry: () => void }) {
  return (
    <section className="page py-16">
      <div className="state-card">
        <span className="text-4xl">?</span>
        <h1>We can’t find that order</h1>
        <p>Check the order link or try again in a moment.</p>
        <button className="button-primary" onClick={retry}>
          Try again
        </button>
      </div>
    </section>
  );
}
