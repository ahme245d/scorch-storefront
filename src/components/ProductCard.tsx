import { Link } from 'react-router-dom';
import { fromPrice, type Product } from '../data/products';
import { price } from '../lib/format';
import { asset, srcSetFor } from '../lib/images';
import { useCart } from '../store/cart';
import { useWishlist } from '../store/wishlist';
import { HeatMeter } from './HeatMeter';
import { HeartIcon, PlusIcon } from './Icons';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { add } = useCart();
  const wishlist = useWishlist();
  const saved = wishlist.has(product.slug);
  const [cover, hover] = product.images;

  return (
    <article className="group">
      <div className="relative overflow-hidden" style={{ backgroundColor: product.tile }}>
        <img
          src={asset(cover.src)}
          srcSet={srcSetFor(cover.src)}
          sizes="(min-width: 1024px) 33vw, 50vw"
          alt={cover.alt}
          width={1400}
          height={1750}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="aspect-[4/5] w-full object-cover transition-transform duration-[900ms] ease-snap group-hover:scale-[1.045]"
        />
        {hover && (
          <img
            src={asset(hover.src)}
            srcSet={srcSetFor(hover.src)}
            sizes="(min-width: 1024px) 33vw, 50vw"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        <Link
          to={`/product/${product.slug}`}
          className="absolute inset-0 z-10 focus-visible:outline-offset-[-4px]"
          aria-label={`${product.name} — ${product.flavour}`}
        />
        {product.badge && (
          <span className="pointer-events-none absolute left-3 top-3 z-20 bg-ink px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper">
            {product.badge}
          </span>
        )}
        <button
          type="button"
          onClick={() => wishlist.toggle(product.slug)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-2 top-2 z-20 grid h-9 w-9 place-items-center bg-paper/85 text-ink backdrop-blur-sm transition-colors hover:bg-ink hover:text-paper"
        >
          <HeartIcon className="h-4 w-4" filled={saved} />
        </button>
        <button
          type="button"
          onClick={() => add(product, product.variants[0])}
          aria-label={`Add ${product.name}, ${product.variants[0].label}, to cart`}
          className="absolute bottom-3 right-3 z-20 grid h-10 w-10 place-items-center bg-ink text-paper transition-all duration-300 hover:bg-ember focus-visible:opacity-100 md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3">
        <h3 className="min-h-[2.1em] text-[15px] leading-[1.05] tracking-tightest sm:text-[18px]">
          <Link
            to={`/product/${product.slug}`}
            className="line-clamp-2 hover:text-ember"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-1 text-[12px] text-ink/55 sm:text-[13px]">{product.flavour}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="font-mono text-[12px] sm:text-[13px]">{price(fromPrice(product))}</p>
          <HeatMeter heat={product.heat} />
        </div>
      </div>
    </article>
  );
}
