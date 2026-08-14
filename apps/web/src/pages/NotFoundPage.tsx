import { Link } from 'react-router-dom';
export function NotFoundPage() {
  return (
    <section className="page py-16">
      <div className="state-card">
        <span className="font-display text-7xl text-tomato">404</span>
        <h1>That page isn’t on the menu</h1>
        <p>Let’s get you back to something delicious.</p>
        <Link className="button-primary" to="/">
          Return to menu
        </Link>
      </div>
    </section>
  );
}
