import { Link } from 'react-router-dom';
import { useCart } from '../cart/cart-context';
import { QuantityControl } from '../components/QuantityControl';
import { formatMoney, menuImage } from '../lib/format';

export function CartPage() {
  const cart = useCart();
  if (!cart.lines.length)
    return (
      <section className="page py-16">
        <div className="state-card">
          <span className="text-5xl">◯</span>
          <h1>Your order is empty</h1>
          <p>Choose something delicious and it’ll show up here.</p>
          <Link to="/" className="button-primary">
            Browse the menu
          </Link>
        </div>
      </section>
    );

  return (
    <section className="page py-12 lg:py-16">
      <p className="eyebrow">Your basket</p>
      <h1 className="mt-2 font-display text-5xl">Nearly dinner.</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {cart.lines.map(({ item, quantity }) => (
            <article
              className="card flex gap-4 p-4 sm:items-center"
              key={item.id}
            >
              <img
                src={menuImage(item.name, item.imageUrl)}
                alt=""
                className="size-24 rounded-2xl object-cover sm:size-28"
              />
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl">{item.name}</h2>
                <p className="mt-1 font-bold text-tomato">
                  {formatMoney(Number(item.price) * quantity)}
                </p>
                <button
                  className="mt-3 text-xs font-bold uppercase tracking-wider text-ink/45 underline"
                  onClick={() => cart.remove(item.id)}
                >
                  Remove
                </button>
              </div>
              <QuantityControl
                name={item.name}
                quantity={quantity}
                onDecrease={() => cart.decrease(item.id)}
                onIncrease={() => cart.increase(item.id)}
              />
            </article>
          ))}
        </div>
        <aside className="card h-fit bg-ink p-6 text-white lg:sticky lg:top-24">
          <p className="text-xs uppercase tracking-[.2em] text-white/55">
            Order total
          </p>
          <div className="my-6 flex items-end justify-between">
            <span>{cart.itemCount} items</span>
            <strong className="font-display text-3xl">
              {formatMoney(cart.total)}
            </strong>
          </div>
          <Link
            to="/checkout"
            className="block rounded-xl bg-tomato px-5 py-4 text-center font-bold"
          >
            Continue to checkout →
          </Link>
          <p className="mt-4 text-center text-xs text-white/45">
            Secure checkout · No payment needed
          </p>
        </aside>
      </div>
    </section>
  );
}
