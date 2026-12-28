import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FREE_SHIPPING_AT } from '../data/products';
import { money } from '../lib/format';
import { asset } from '../lib/images';
import {
  formatCardNumber,
  formatExpiry,
  validateCheckout,
  type CheckoutErrors,
  type CheckoutValues,
} from '../lib/validation';
import { useCart, type CartItem } from '../store/cart';

const emptyValues: CheckoutValues = {
  email: '',
  firstName: '',
  lastName: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'Egypt',
  cardName: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',
};

const countries = ['Egypt', 'United Arab Emirates', 'Saudi Arabia', 'United Kingdom', 'Germany', 'France', 'United States'];

export interface PlacedOrder {
  id: string;
  email: string;
  name: string;
  total: number;
  items: CartItem[];
}

interface FieldProps {
  id: keyof CheckoutValues;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'email' | 'tel';
  placeholder?: string;
  maxLength?: number;
  className?: string;
}

function Field({ id, label, value, error, onChange, type = 'text', autoComplete, inputMode, placeholder, maxLength, className = '' }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`field ${error ? 'field-error' : ''}`}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
          {error}
        </p>
      )}
    </div>
  );
}

export function Checkout() {
  const { items, subtotal, clear } = useCart();
  const [values, setValues] = useState<CheckoutValues>(emptyValues);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();

  const shipping = subtotal >= FREE_SHIPPING_AT ? 0 : 500;
  const total = subtotal + shipping;

  const setValue = (key: keyof CheckoutValues) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateCheckout(values);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      const field = formRef.current?.querySelector<HTMLElement>(`#${firstError}`);
      field?.focus();
      return;
    }
    setSubmitting(true);
    const order: PlacedOrder = {
      id: `SC-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      email: values.email,
      name: `${values.firstName} ${values.lastName}`.trim(),
      total,
      items,
    };
    window.setTimeout(() => {
      clear();
      navigate(`/order/${order.id}`, { state: { order } });
    }, 600);
  };

  if (items.length === 0 && !submitting) {
    return (
      <div className="wrap py-24">
        <p className="font-display text-4xl uppercase leading-[0.9] tracking-tightest">
          Nothing
          <br />
          to check out.
        </p>
        <p className="mt-3 max-w-[36ch] text-[14px] text-ink/60">
          The bag is empty. Pick a bottle and come back — the batch is small but it is not gone yet.
        </p>
        <Link to="/shop" className="btn-solid mt-6">
          Shop the line
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap pb-16 pt-8 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
        <div>
          <p className="eyebrow text-ink/50">Checkout</p>
          <h1 className="mt-2 text-[13vw] leading-[0.82] tracking-tightest sm:text-[56px]">Almost hot</h1>
        </div>
        <p className="mb-1 max-w-[34ch] font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink/50">
          Demo store · no card is charged · 4242 4242 4242 4242 works
        </p>
      </div>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_0.9fr] lg:gap-16">
        <div className="space-y-10">
          <fieldset>
            <legend className="mb-4 font-display text-xl uppercase tracking-tightest">1 — Contact</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@email.com"
                value={values.email}
                error={errors.email}
                onChange={setValue('email')}
                className="sm:col-span-2"
              />
              <Field id="firstName" label="First name" autoComplete="given-name" value={values.firstName} error={errors.firstName} onChange={setValue('firstName')} />
              <Field id="lastName" label="Last name" autoComplete="family-name" value={values.lastName} error={errors.lastName} onChange={setValue('lastName')} />
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-4 font-display text-xl uppercase tracking-tightest">2 — Delivery</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="address" label="Street address" autoComplete="street-address" value={values.address} error={errors.address} onChange={setValue('address')} className="sm:col-span-2" />
              <Field id="city" label="City" autoComplete="address-level2" value={values.city} error={errors.city} onChange={setValue('city')} />
              <Field id="postalCode" label="Postal code" autoComplete="postal-code" value={values.postalCode} error={errors.postalCode} onChange={setValue('postalCode')} />
              <div className="sm:col-span-2">
                <label htmlFor="country" className="label">
                  Country
                </label>
                <select
                  id="country"
                  name="country"
                  value={values.country}
                  onChange={(event) => setValue('country')(event.target.value)}
                  autoComplete="country-name"
                  className={`field ${errors.country ? 'field-error' : ''}`}
                >
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                {errors.country && (
                  <p id="country-error" className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ember">
                    {errors.country}
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-4 font-display text-xl uppercase tracking-tightest">3 — Payment</legend>
            <p className="mb-4 max-w-[46ch] font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] text-ink/45">
              This is a portfolio build. Nothing is charged, nothing is stored beyond this browser.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="cardName" label="Name on card" autoComplete="cc-name" value={values.cardName} error={errors.cardName} onChange={setValue('cardName')} className="sm:col-span-2" />
              <Field
                id="cardNumber"
                label="Card number"
                autoComplete="cc-number"
                inputMode="numeric"
                placeholder="4242 4242 4242 4242"
                maxLength={19}
                value={values.cardNumber}
                error={errors.cardNumber}
                onChange={(value) => setValue('cardNumber')(formatCardNumber(value))}
                className="sm:col-span-2"
              />
              <Field
                id="cardExpiry"
                label="Expiry (MM/YY)"
                autoComplete="cc-exp"
                inputMode="numeric"
                placeholder="09/29"
                maxLength={5}
                value={values.cardExpiry}
                error={errors.cardExpiry}
                onChange={(value) => setValue('cardExpiry')(formatExpiry(value))}
              />
              <Field
                id="cardCvc"
                label="CVC"
                autoComplete="cc-csc"
                inputMode="numeric"
                placeholder="123"
                maxLength={4}
                value={values.cardCvc}
                error={errors.cardCvc}
                onChange={(value) => setValue('cardCvc')(value.replace(/\D/g, '').slice(0, 4))}
              />
            </div>
          </fieldset>
        </div>

        <aside className="h-fit border border-ink/20 p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60">Your order</h2>
          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3">
                <img
                  src={asset(item.product.images[0].src.replace('.webp', '-sm.webp'))}
                  alt=""
                  width={56}
                  height={70}
                  className="h-[70px] w-14 shrink-0 object-cover"
                  style={{ backgroundColor: item.product.tile }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[12px] uppercase tracking-tightest">{item.product.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">
                    {item.variant.label} × {item.qty}
                  </p>
                </div>
                <p className="font-mono text-[11px]">{money(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-ink/15 pt-4 text-[13px]">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="font-mono">{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Shipping</dt>
              <dd className="font-mono">{shipping === 0 ? 'Free' : money(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink/15 pt-3 text-[16px]">
              <dt className="font-display uppercase tracking-tightest">Total</dt>
              <dd className="font-mono">{money(total)}</dd>
            </div>
          </dl>
          <button type="submit" disabled={submitting} className="btn-solid mt-5 w-full disabled:opacity-60">
            {submitting ? 'Placing order…' : `Pay ${money(total)}`}
          </button>
          <Link to="/shop" className="mt-3 block text-center font-mono text-[10px] uppercase tracking-[0.16em] text-ink/55 hover:text-ink">
            Back to shop
          </Link>
        </aside>
      </form>
    </div>
  );
}
