import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FREE_SHIPPING_AT } from '../data/products';
import { money } from '../lib/format';
import { asset } from '../lib/images';
import { useScrollLock } from '../lib/hooks';
import { useCart } from '../store/cart';
import { CloseIcon, MinusIcon, PlusIcon } from './Icons';

export function CartDrawer() {
  const { items, count, subtotal, isOpen, closeCart, setQty, remove } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;
  const remaining = Math.max(0, FREE_SHIPPING_AT - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_AT) * 100);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close cart"
        onClick={closeCart}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/45 backdrop-blur-[2px]"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-paper shadow-2xl"
        style={{ animation: 'drawer-in 420ms cubic-bezier(.22,1,.36,1)' }}
      >
        <div className="flex items-center justify-between border-b border-ink/15 px-5 py-4">
          <h2 className="text-xl tracking-tightest">Your bag ({count})</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="grid h-9 w-9 place-items-center hover:text-ember"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5">
            <p className="font-display text-3xl uppercase leading-[0.9] tracking-tightest">
              Your bag is
              <br />
              suspiciously light.
            </p>
            <p className="text-[14px] text-ink/60">Six bottles. Pick a lane, or take the whole ladder.</p>
            <Link to="/shop" onClick={closeCart} className="btn-solid">
              Shop the line
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-ink/10 px-5 py-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink/60">
                {remaining === 0 ? 'Free shipping unlocked' : `${money(remaining)} from free shipping`}
              </p>
              <div className="mt-2 h-[3px] w-full bg-ink/15">
                <div
                  className="h-full bg-ember transition-[width] duration-500 ease-snap"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4">
                  <Link to={`/product/${item.product.slug}`} onClick={closeCart} className="shrink-0">
                    <img
                      src={asset(item.product.images[0].src)}
                      alt={item.product.images[0].alt}
                      width={80}
                      height={100}
                      className="h-[100px] w-20 object-cover"
                      style={{ backgroundColor: item.product.tile }}
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-display text-[15px] uppercase leading-none tracking-tightest">
                          {item.product.name}
                        </p>
                        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">
                          {item.variant.label}
                        </p>
                      </div>
                      <p className="shrink-0 font-mono text-[12px]">{money(item.lineTotal)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-ink/20">
                        <button
                          type="button"
                          onClick={() => setQty(item.key, item.qty - 1)}
                          aria-label={`Decrease ${item.product.name} quantity`}
                          className="grid h-7 w-7 place-items-center hover:bg-ink hover:text-paper"
                        >
                          <MinusIcon className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center font-mono text-[11px]">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(item.key, item.qty + 1)}
                          aria-label={`Increase ${item.product.name} quantity`}
                          className="grid h-7 w-7 place-items-center hover:bg-ink hover:text-paper"
                        >
                          <PlusIcon className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item.key)}
                        className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45 underline-offset-4 hover:text-ember hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-ink/15 px-5 py-4">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em]">Subtotal</span>
                <span className="font-display text-2xl tracking-tightest">{money(subtotal)}</span>
              </div>
              <p className="mt-1 text-[11px] text-ink/50">Taxes and shipping calculated at checkout.</p>
              <Link to="/checkout" onClick={closeCart} className="btn-solid mt-4 w-full">
                Checkout
              </Link>
              <button type="button" onClick={closeCart} className="mt-3 w-full font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60 hover:text-ink">
                Keep shopping
              </button>
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes drawer-in { from { transform: translateX(24px); opacity: 0 } to { transform: none; opacity: 1 } }`}</style>
    </div>
  );
}
