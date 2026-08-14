import { Link, Outlet } from 'react-router-dom';
import { useCart } from '../cart/cart-context';

export function AppShell() {
  const { itemCount } = useCart();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-xl">
        <div className="page flex h-18 items-center justify-between">
          <Link
            to="/"
            className="group flex items-center gap-3"
            aria-label="Good Plate home"
          >
            <span className="grid size-10 place-items-center rounded-full bg-tomato text-xl text-white transition-transform group-hover:-rotate-6">
              ✦
            </span>
            <span>
              <b className="font-display text-xl">Good Plate</b>
              <small className="block text-[10px] uppercase tracking-[.22em] text-ink/50">
                Kitchen & delivery
              </small>
            </span>
          </Link>
          <Link
            to="/cart"
            className="button-secondary relative"
            aria-label={`Open cart with ${itemCount} items`}
          >
            Cart{' '}
            <span className="ml-2 grid size-6 place-items-center rounded-full bg-ink text-xs text-white">
              {itemCount}
            </span>
          </Link>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="page mt-20 border-t border-ink/10 py-8 text-sm text-ink/55">
        Made fresh. Delivered thoughtfully.{' '}
        <span className="float-right">© 2026 Good Plate</span>
      </footer>
    </div>
  );
}
