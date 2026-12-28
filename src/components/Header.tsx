import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../store/cart';
import { useWishlist } from '../store/wishlist';
import { BagIcon, CloseIcon, HeartIcon, MenuIcon } from './Icons';

const links = [
  { to: '/shop', label: 'Shop' },
  { to: '/shop?heat=5', label: 'Hot stuff' },
  { to: '/about', label: 'About' },
];

export function Header() {
  const { count, openCart } = useCart();
  const wishlist = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur-sm">
      <div className="wrap flex h-14 items-center justify-between gap-4 sm:h-[72px]">
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="-ml-2 grid h-10 w-10 place-items-center"
          >
            {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        <Link to="/" className="font-display text-[22px] uppercase leading-none tracking-tightest sm:text-[26px]">
          Scorch<span className="text-ember">.</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `font-mono text-[11px] uppercase tracking-[0.18em] transition-colors hover:text-ember ${
                  isActive ? 'text-ember' : ''
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            to="/wishlist"
            className="relative grid h-10 w-10 place-items-center transition-colors hover:text-ember"
            aria-label={`Wishlist, ${wishlist.slugs.length} saved`}
          >
            <HeartIcon className="h-[18px] w-[18px]" />
            {wishlist.slugs.length > 0 && (
              <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center bg-ember px-1 font-mono text-[9px] text-paper">
                {wishlist.slugs.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={openCart}
            className="relative grid h-10 w-10 place-items-center transition-colors hover:text-ember"
            aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
          >
            <BagIcon className="h-[18px] w-[18px]" />
            {count > 0 && (
              <span className="absolute right-0 top-1 grid h-4 min-w-4 place-items-center bg-ink px-1 font-mono text-[9px] text-paper">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className="border-t border-ink/10 bg-paper px-4 pb-8 pt-4 lg:hidden"
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="border-b border-ink/10 py-4 font-display text-3xl uppercase tracking-tightest hover:text-ember"
            >
              {link.label}
            </Link>
          ))}
          <Link to="/wishlist" className="py-4 font-display text-3xl uppercase tracking-tightest hover:text-ember">
            Wishlist
          </Link>
        </nav>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/50">
          Small batch · Cairo · Free shipping over $40
        </p>
      </div>
    </header>
  );
}
