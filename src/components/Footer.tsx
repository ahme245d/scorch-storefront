import { useState } from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <footer className="on-dark mt-24 bg-ink text-paper">
      <div className="wrap py-14 sm:py-20">
        <div className="grid gap-10 border-b border-paper/15 pb-12 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="max-w-[16ch] font-display text-[13vw] uppercase leading-[0.82] tracking-tightest sm:text-[72px]">
              Stay
              <br />
              hot.
            </p>
            <p className="mt-5 max-w-[34ch] text-[14px] text-paper/60">
              One email a month: new batches, restocks, and the occasional recipe that goes too far.
            </p>
            <form
              className="mt-6 flex max-w-md flex-col gap-2 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                setSent(true);
              }}
            >
              <label htmlFor="newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@email.com"
                className="min-w-0 flex-1 border border-paper/25 bg-transparent px-3 py-3 font-sans text-[14px] text-paper placeholder:text-paper/35 focus:border-lime focus:outline-none"
              />
              <button type="submit" className="btn-lime shrink-0">
                {sent ? 'You are in' : 'Sign up'}
              </button>
            </form>
            <p aria-live="polite" className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-lime">
              {sent ? 'Added. Watch your inbox.' : ''}
            </p>
          </div>

          <nav aria-label="Shop" className="text-[13px]">
            <h2 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">Shop</h2>
            <ul className="space-y-2.5">
              <li><Link to="/shop" className="link-underline">All bottles</Link></li>
              <li><Link to="/shop?category=sauces" className="link-underline">Sauces</Link></li>
              <li><Link to="/shop?category=kits" className="link-underline">Kits</Link></li>
              <li><Link to="/shop?category=pantry" className="link-underline">Pantry</Link></li>
              <li><Link to="/wishlist" className="link-underline">Wishlist</Link></li>
            </ul>
          </nav>

          <nav aria-label="Info" className="text-[13px]">
            <h2 className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/40">Info</h2>
            <ul className="space-y-2.5">
              <li><Link to="/about" className="link-underline">Our story</Link></li>
              <li><Link to="/about#heat" className="link-underline">Heat guide</Link></li>
              <li><Link to="/about#shipping" className="link-underline">Shipping &amp; returns</Link></li>
              <li><a href="mailto:hello@scorch.example" className="link-underline">hello@scorch.example</a></li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-3 pt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Scorch Sauce Co. — a demo storefront</p>
          <p>Cairo · Bottled in batches of 400 · No payment is taken here</p>
        </div>
      </div>
    </footer>
  );
}
