import { Link } from 'react-router-dom';
import { price } from '../lib/format';
import { asset } from '../lib/images';
import { useCart } from '../store/cart';
import { useWishlist } from '../store/wishlist';
import { HeatMeter } from '../components/HeatMeter';
import { CloseIcon } from '../components/Icons';

export function Wishlist() {
  const { items, toggle } = useWishlist();
  const { add } = useCart();

  return (
    <div className="wrap pb-10 pt-10 sm:pt-14">
      <header className="border-b border-ink pb-6">
        <p className="eyebrow text-ink/50">Saved</p>
        <h1 className="mt-3 text-[16vw] leading-[0.80] tracking-tightest sm:text-[88px]">Wishlist</h1>
        <p className="mt-3 max-w-[40ch] text-[14px] text-ink/60">
          {items.length === 0
            ? 'Nothing saved yet. Tap the heart on any bottle to keep it here.'
            : `${items.length} ${items.length === 1 ? 'bottle' : 'bottles'} waiting. They stay here on this device.`}
        </p>
      </header>

      {items.length === 0 ? (
        <Link to="/shop" className="btn-solid mt-8">
          Shop the line
        </Link>
      ) : (
        <ul className="mt-8 divide-y divide-ink/15 border-y border-ink/15">
          {items.map((product) => (
            <li key={product.slug} className="grid grid-cols-[92px_1fr] gap-4 py-5 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:gap-6">
              <Link to={`/product/${product.slug}`} className="block" style={{ backgroundColor: product.tile }}>
                <img
                  src={asset(product.images[0].src)}
                  alt={product.images[0].alt}
                  width={120}
                  height={150}
                  className="aspect-[4/5] w-full object-cover"
                />
              </Link>
              <div>
                <h2 className="text-xl leading-none tracking-tightest">
                  <Link to={`/product/${product.slug}`} className="hover:text-ember">
                    {product.name}
                  </Link>
                </h2>
                <p className="mt-1.5 text-[13px] text-ink/55">{product.flavour}</p>
                <div className="mt-2 flex items-center gap-4">
                  <span className="font-mono text-[12px]">{price(product.variants[0].price)}</span>
                  <HeatMeter heat={product.heat} />
                </div>
              </div>
              <div className="col-span-2 flex items-center gap-3 sm:col-span-1">
                <button type="button" onClick={() => add(product, product.variants[0])} className="btn-outline flex-1 sm:flex-none">
                  Add to bag
                </button>
                <button
                  type="button"
                  onClick={() => toggle(product.slug)}
                  aria-label={`Remove ${product.name} from wishlist`}
                  className="grid h-11 w-11 place-items-center border border-ink/25 hover:border-ink hover:text-ember"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
