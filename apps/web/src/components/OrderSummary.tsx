import { useCart } from '../cart/cart-context';
import { formatMoney } from '../lib/format';

export function OrderSummary() {
  const { lines, total } = useCart();
  return (
    <aside className="card h-fit p-6 lg:sticky lg:top-24">
      <p className="eyebrow">Your order</p>
      <h2 className="mt-2 font-display text-2xl">The good stuff</h2>
      <div className="mt-6 space-y-4">
        {lines.map(({ item, quantity }) => (
          <div key={item.id} className="flex justify-between gap-4 text-sm">
            <span>
              <b>{quantity}×</b> {item.name}
            </span>
            <span>{formatMoney(Number(item.price) * quantity)}</span>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-between border-t border-ink/10 pt-5 text-lg font-bold">
        <span>Total</span>
        <span>{formatMoney(total)}</span>
      </div>
      <p className="mt-2 text-xs text-ink/50">
        Taxes and delivery included. Final total is confirmed by the kitchen.
      </p>
    </aside>
  );
}
