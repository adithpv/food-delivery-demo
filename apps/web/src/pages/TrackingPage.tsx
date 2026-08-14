import { Link, useParams } from 'react-router-dom';
import { useOrder } from '../hooks/useOrder';
import { OrderTimeline } from '../components/OrderTimeline';
import { formatMoney, formatOrderId } from '../lib/format';
import { LoadingOrder, OrderError } from './ConfirmationPage';

export function TrackingPage() {
  const { id = '' } = useParams();
  const order = useOrder(id);
  if (order.isPending) return <LoadingOrder />;
  if (order.isError || !order.data)
    return <OrderError retry={() => void order.refetch()} />;
  return (
    <section className="page py-12 lg:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Order #{formatOrderId(order.data.id)}</p>
            <h1 className="mt-2 font-display text-5xl">On its way to you.</h1>
          </div>
          <span
            className={`rounded-full px-4 py-2 text-xs font-bold ${order.connection === 'live' ? 'bg-sage/15 text-sage' : 'bg-amber-100 text-amber-800'}`}
          >
            <span className="mr-2">●</span>
            {order.connection === 'live'
              ? 'Live updates'
              : 'Checking for updates'}
          </span>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_300px]">
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Current progress</p>
            <OrderTimeline status={order.data.status} />
          </div>
          <aside className="card h-fit p-6">
            <p className="eyebrow">Order summary</p>
            <div className="mt-5 space-y-3">
              {order.data.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.quantity}× {item.name}
                  </span>
                  <span>{formatMoney(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-between border-t border-ink/10 pt-5 font-bold">
              <span>Total</span>
              <span>{formatMoney(order.data.totalAmount)}</span>
            </div>
            <p className="mt-5 text-sm leading-6 text-ink/55">
              <b className="text-ink">Delivery address</b>
              <br />
              {order.data.deliveryAddress}
            </p>
          </aside>
        </div>
        <Link to="/" className="button-secondary mt-8 inline-flex">
          ← Back to menu
        </Link>
      </div>
    </section>
  );
}
