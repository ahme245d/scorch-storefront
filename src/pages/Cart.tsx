import { Link } from 'react-router-dom';
import { FREE_SHIPPING_AT } from '../data/products';
import { money, plural } from '../lib/format';
import { asset } from '../lib/images';
import { useCart } from '../store/cart';
import { QuantityStepper } from '../components/QuantityStepper';
import { CloseIcon } from '../components/Icons';

export function Cart() {
  const { items, count, subtotal, setQty, remove } = useCart();
  const shipping = subtotal >= FREE_SHIPPING_AT || subtotal === 0 ? 0 : 500;

  return (
    <div className="wrap pb-10 pt-10 sm:pt-14">
      <header className="border-b border-ink pb-6">
        <p className="eyebrow text-ink/50">Bag</p>
        <h1 className="mt-3 text-[16vw] leading-[0.80] tracking-tightest sm:text-[88px]">Your bag</h1>
      </header>

      {items.length === 0 ? (
        <div className="py-20">
          <p className="font-display text-4xl uppercase leading-[0.9] tracking-tightest">
            Empty.
            <br />
            Fixable.
          </p>
          <Link to="/shop" className="btn-solid mt-8">
            Shop the line
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_0.9fr] lg:gap-16">
          <ul className="divide-y divide-ink/15 border-y border-ink/15">
            {items.map((item) => (
              <li key={item.key} className="flex gap-4 py-5 sm:gap-6">
                <Link to={`/product/${item.product.slug}`} className="shrink-0" style={{ backgroundColor: item.product.tile }}>
                  <img
                    src={asset(item.product.images[0].src)}
                    alt={item.product.images[0].alt}
                    width={140}
                    height={175}
                    className="h-[120px] w-[96px] object-cover sm:h-[160px] sm:w-32"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="truncate text-xl leading-none tracking-tightest">
                        <Link to={`/product/${item.product.slug}`} className="hover:text-ember">
                          {item.product.name}
                        </Link>
                      </h2>
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">
                        {item.variant.label} · {item.variant.sku}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-[13px]">{money(item.lineTotal)}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <QuantityStepper
                      value={item.qty}
                      onChange={(next) => setQty(item.key, next)}
                      label={`Quantity for ${item.product.name}`}
                      compact
                    />
                    <button
                      type="button"
                      onClick={() => remove(item.key)}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50 hover:text-ember"
                    >
                      <CloseIcon className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit border border-ink/20 p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60">Summary</h2>
            <dl className="mt-4 space-y-2 text-[14px]">
              <div className="flex justify-between">
                <dt>Subtotal ({plural(count, 'item')})</dt>
                <dd className="font-mono">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd className="font-mono">{shipping === 0 ? 'Free' : money(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-ink/15 pt-3 text-[16px]">
                <dt className="font-display uppercase tracking-tightest">Total</dt>
                <dd className="font-mono">{money(subtotal + shipping)}</dd>
              </div>
            </dl>
            {subtotal < FREE_SHIPPING_AT && (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">
                Add {money(FREE_SHIPPING_AT - subtotal)} for free shipping
              </p>
            )}
            <Link to="/checkout" className="btn-solid mt-5 w-full">
              Checkout
            </Link>
            <Link to="/shop" className="mt-3 block text-center font-mono text-[10px] uppercase tracking-[0.16em] text-ink/55 hover:text-ink">
              Keep shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
