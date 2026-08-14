import { orderStatuses, type OrderStatus } from '@food-delivery/shared';

const labels: Record<OrderStatus, { title: string; detail: string }> = {
  RECEIVED: { title: 'Order received', detail: 'The kitchen has your order.' },
  PREPARING: { title: 'Preparing', detail: 'Your food is being made fresh.' },
  OUT_FOR_DELIVERY: {
    title: 'Out for delivery',
    detail: 'Your order is on the move.',
  },
  DELIVERED: { title: 'Delivered', detail: 'Time to enjoy your meal.' },
};

export function OrderTimeline({ status }: { status: OrderStatus }) {
  const activeIndex = orderStatuses.indexOf(status);
  return (
    <ol className="mt-8 space-y-1">
      {orderStatuses.map((step, index) => {
        const complete = index < activeIndex;
        const active = index === activeIndex;
        return (
          <li key={step} className="grid grid-cols-[42px_1fr] gap-4">
            <div className="flex flex-col items-center">
              <span
                className={`grid size-9 place-items-center rounded-full border-2 font-bold ${complete ? 'border-sage bg-sage text-white' : active ? 'border-tomato bg-tomato text-white' : 'border-ink/15 text-ink/30'}`}
              >
                {complete ? '✓' : active ? '●' : '○'}
              </span>
              {index < orderStatuses.length - 1 && (
                <span
                  className={`h-12 w-px ${complete ? 'bg-sage' : 'bg-ink/15'}`}
                />
              )}
            </div>
            <div className="pt-1">
              <b
                className={
                  active ? 'text-tomato' : complete ? 'text-ink' : 'text-ink/35'
                }
              >
                {labels[step].title}
              </b>
              <p className="mt-0.5 text-sm text-ink/50">
                {labels[step].detail}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
