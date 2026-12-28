import { Link, useLocation, useParams } from 'react-router-dom';
import { money } from '../lib/format';
import type { PlacedOrder } from './Checkout';
import { CheckIcon } from '../components/Icons';

export function OrderConfirmation() {
  const { id = '' } = useParams();
  const location = useLocation();
  const order = (location.state as { order?: PlacedOrder } | null)?.order;

  return (
    <div className="wrap pb-16 pt-10 sm:pt-16">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center bg-ember text-paper">
            <CheckIcon className="h-5 w-5" />
          </span>
          <p className="eyebrow text-ink/60">Order {id} confirmed</p>
        </div>

        <h1 className="mt-5 text-[15vw] leading-[0.80] tracking-tightest sm:text-[76px]">
          You are
          <br />
          in the
          <br />
          heat.
        </h1>

        <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-ink/70">
          {order
            ? `Thanks${order.name ? `, ${order.name.split(' ')[0]}` : ''}. A receipt is on its way to ${order.email}. Bottles leave Cairo within 48 hours.`
            : 'This order is confirmed. A receipt is on its way. Bottles leave Cairo within 48 hours.'}
        </p>

        {order && (
          <div className="mt-8 border border-ink/20">
            <ul className="divide-y divide-ink/10">
              {order.items.map((item) => (
                <li key={item.key} className="flex items-baseline justify-between gap-4 px-5 py-3.5">
                  <span className="text-[14px]">
                    {item.product.name}
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">
                      {item.variant.label} × {item.qty}
                    </span>
                  </span>
                  <span className="font-mono text-[12px]">{money(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-baseline justify-between border-t border-ink/20 px-5 py-4">
              <span className="font-display uppercase tracking-tightest">Paid</span>
              <span className="font-mono text-[15px]">{money(order.total)}</span>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ['01', 'We bottle', 'Your order is added to the next batch run.'],
            ['02', 'We ship', 'Posted from Cairo in recycled pulp within 48 hours.'],
            ['03', 'You burn', 'Start at a teaspoon. Keep the milk close.'],
          ].map(([step, title, body]) => (
            <div key={step} className="border-t border-ink/20 pt-3">
              <p className="font-mono text-[10px] tracking-[0.16em] text-ink/40">{step}</p>
              <p className="mt-1.5 font-display text-[13px] uppercase tracking-tightest">{title}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-ink/55">{body}</p>
            </div>
          ))}
        </div>

        <Link to="/shop" className="btn-solid mt-10">
          Back to the shelf
        </Link>
      </div>
    </div>
  );
}
