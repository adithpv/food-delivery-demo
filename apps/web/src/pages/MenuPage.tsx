import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getMenu } from '../api/menu';
import { useCart } from '../cart/cart-context';
import { formatMoney, menuImage } from '../lib/format';

export function MenuPage() {
  const menu = useQuery({ queryKey: ['menu'], queryFn: getMenu });
  const cart = useCart();

  return (
    <>
      <section className="page grid gap-8 py-12 lg:grid-cols-[1.25fr_.75fr] lg:items-end lg:py-20">
        <div>
          <p className="eyebrow">Today’s menu · Made to order</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[.96] sm:text-7xl">
            Comfort food,
            <br />
            <i className="font-normal text-tomato">done properly.</i>
          </h1>
        </div>
        <p className="max-w-md text-lg leading-8 text-ink/65">
          Six kitchen favourites, honest ingredients, and a live look at your
          order from our counter to your door.
        </p>
      </section>

      <section className="page" aria-labelledby="menu-heading">
        <div className="mb-7 flex items-end justify-between border-b border-ink/10 pb-4">
          <div>
            <p className="eyebrow">Kitchen selection</p>
            <h2 id="menu-heading" className="font-display text-3xl">
              Pick your favourites
            </h2>
          </div>
          <span className="hidden text-sm text-ink/50 sm:block">
            Freshly prepared · ₹ INR
          </span>
        </div>

        {menu.isPending && (
          <div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading menu"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="card h-96 animate-pulse bg-white/50" />
            ))}
          </div>
        )}
        {menu.isError && (
          <div className="state-card">
            <span className="text-4xl">↻</span>
            <h3>Our menu took a detour</h3>
            <p>We couldn’t reach the kitchen. Please try again.</p>
            <button
              className="button-primary"
              onClick={() => void menu.refetch()}
            >
              Retry menu
            </button>
          </div>
        )}
        {menu.data?.length === 0 && (
          <div className="state-card">
            <span className="text-4xl">☼</span>
            <h3>The kitchen is taking a breather</h3>
            <p>There are no dishes on today’s menu. Check back soon.</p>
          </div>
        )}
        {menu.data && menu.data.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {menu.data.map((item) => (
              <article key={item.id} className="card group overflow-hidden">
                <div className="relative h-52 overflow-hidden bg-sage/20">
                  <img
                    src={menuImage(item.name, item.imageUrl)}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {!item.isAvailable && (
                    <span className="absolute inset-0 grid place-items-center bg-ink/70 font-bold text-white">
                      Sold out today
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-2xl">{item.name}</h3>
                    <span className="font-bold text-tomato">
                      {formatMoney(item.price)}
                    </span>
                  </div>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-ink/60">
                    {item.description}
                  </p>
                  <button
                    disabled={!item.isAvailable}
                    className="button-primary mt-5 w-full"
                    onClick={() => cart.add(item)}
                  >
                    {item.isAvailable ? 'Add to order' : 'Unavailable'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {cart.itemCount > 0 && (
        <div className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-lg items-center justify-between rounded-2xl bg-ink p-3 pl-5 text-white shadow-2xl">
          <span>
            <b>
              {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}
            </b>
            <small className="ml-2 text-white/60">
              {formatMoney(cart.total)}
            </small>
          </span>
          <Link
            className="rounded-xl bg-cream px-5 py-3 font-bold text-ink"
            to="/cart"
          >
            View order →
          </Link>
        </div>
      )}
    </>
  );
}
