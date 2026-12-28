import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bySlug, heatLabels, products } from '../data/products';
import { money, price } from '../lib/format';
import { asset, srcSetFor } from '../lib/images';
import { useCart } from '../store/cart';
import { useWishlist } from '../store/wishlist';
import { HeatMeter } from '../components/HeatMeter';
import { QuantityStepper } from '../components/QuantityStepper';
import { ProductCard } from '../components/ProductCard';
import { ArrowIcon, CheckIcon, HeartIcon, StarIcon } from '../components/Icons';

export function ProductPage() {
  const { slug = '' } = useParams();
  const product = bySlug(slug);
  const { add } = useCart();
  const wishlist = useWishlist();
  const [variantId, setVariantId] = useState(product?.variants[0]?.id ?? '');
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const variant = useMemo(
    () => product?.variants.find((v) => v.id === variantId) ?? product?.variants[0],
    [product, variantId],
  );

  if (!product || !variant) {
    return (
      <div className="wrap py-24 text-center">
        <p className="font-display text-4xl uppercase tracking-tightest">Bottle not found.</p>
        <p className="mt-3 text-[14px] text-ink/60">It may have sold out with batch 013.</p>
        <Link to="/shop" className="btn-solid mt-6">
          Back to the shelf
        </Link>
      </div>
    );
  }

  const saved = wishlist.has(product.slug);
  const related = products.filter((p) => product.pairsWith.includes(p.slug)).slice(0, 3);
  const image = product.images[activeImage];

  const addToBag = () => add(product, variant, qty);

  return (
    <div className="pb-24 lg:pb-0">
      <div className="wrap pt-6">
        <nav aria-label="Breadcrumb" className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/45">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to="/" className="hover:text-ink">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/shop" className="hover:text-ink">Shop</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to={`/shop?category=${product.category}`} className="hover:text-ink">{product.category}</Link></li>
            <li aria-hidden="true">/</li>
            <li className="text-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-14">
          {/* gallery */}
          <div>
            <div className="relative overflow-hidden" style={{ backgroundColor: product.tile }}>
              <img
                key={image.src}
                src={asset(image.src)}
                srcSet={srcSetFor(image.src)}
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt={image.alt}
                width={1400}
                height={1750}
                fetchPriority="high"
                className="aspect-[4/5] w-full object-cover"
              />
              {product.badge && (
                <span className="absolute left-4 top-4 bg-ink px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-paper">
                  {product.badge}
                </span>
              )}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {product.images.map((thumb, index) => (
                <button
                  key={thumb.src}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}: ${thumb.alt}`}
                  aria-pressed={index === activeImage}
                  className={`relative overflow-hidden border-2 transition-colors ${
                    index === activeImage ? 'border-ink' : 'border-transparent hover:border-ink/30'
                  }`}
                  style={{ backgroundColor: product.tile }}
                >
                  <img
                    src={asset(thumb.src.replace('.webp', '-sm.webp'))}
                    alt=""
                    width={700}
                    height={875}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* details */}
          <div className="lg:sticky lg:top-24 lg:h-fit">
            <div className="flex items-center justify-between gap-4">
              <p className="eyebrow text-ink/50">
                {product.category} · {product.scoville}
              </p>
              <div className="flex items-center gap-1 font-mono text-[11px] text-ink/60">
                <StarIcon className="h-3 w-3 text-ember" />
                {product.rating} ({product.reviews})
              </div>
            </div>

            <h1 className="mt-3 text-[15vw] leading-[0.82] tracking-tightest sm:text-[64px]">{product.name}</h1>
            <p className="mt-3 text-[15px] text-ink/60">{product.flavour}</p>

            <div className="mt-5 flex items-baseline gap-3">
              <p className="font-display text-3xl tracking-tightest">{price(variant.price)}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">{variant.label}</p>
            </div>

            <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-ink/70">{product.story}</p>

            <fieldset className="mt-7">
              <legend className="label">Size</legend>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setVariantId(option.id)}
                    aria-pressed={option.id === variant.id}
                    className={`border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                      option.id === variant.id
                        ? 'border-ink bg-ink text-paper'
                        : 'border-ink/25 hover:border-ink'
                    }`}
                  >
                    {option.label} — {price(option.price)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 flex items-center justify-between gap-4 border-y border-ink/15 py-4">
              <div>
                <p className="label mb-1">Heat</p>
                <HeatMeter heat={product.heat} showLabel />
              </div>
              <div className="text-right">
                <p className="label mb-1">{heatLabels[product.heat]}</p>
                <p className="font-mono text-[11px] text-ink/50">{product.scoville}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <QuantityStepper value={qty} onChange={setQty} />
              <button type="button" onClick={addToBag} className="btn-solid flex-1">
                Add to bag — {money(variant.price * qty)}
              </button>
              <button
                type="button"
                onClick={() => wishlist.toggle(product.slug)}
                aria-pressed={saved}
                className={`grid h-[52px] w-[52px] shrink-0 place-items-center border transition-colors ${
                  saved ? 'border-ember bg-ember text-paper' : 'border-ink/25 hover:border-ink'
                }`}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <HeartIcon className="h-5 w-5" filled={saved} />
              </button>
            </div>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">
              <li className="flex items-center gap-1.5"><CheckIcon className="h-3 w-3" /> Free shipping over $40</li>
              <li className="flex items-center gap-1.5"><CheckIcon className="h-3 w-3" /> Ships in 48 hours</li>
              <li className="flex items-center gap-1.5"><CheckIcon className="h-3 w-3" /> 30-day heat guarantee</li>
            </ul>

            <div className="mt-8 border-t border-ink/15">
              {[
                { title: 'Ingredients', body: product.ingredients },
                {
                  title: 'Shipping & returns',
                  body: 'Packed in recycled pulp and posted from Cairo within 48 hours. Free over $40, otherwise $5 flat. Not hot enough, or too hot? Tell us within 30 days and we will swap it.',
                },
                {
                  title: 'How to use it',
                  body: 'Shake before every use — the fruit separates. Start with a teaspoon per portion, especially above heat 4. Keep it out of direct sunlight and finish within six months of opening.',
                },
              ].map((section) => (
                <details key={section.title} className="group border-b border-ink/15">
                  <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-mono text-[11px] uppercase tracking-[0.16em]">
                    {section.title}
                    <span className="text-base transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-[52ch] pb-5 text-[14px] leading-relaxed text-ink/65">{section.body}</p>
                </details>
              ))}
            </div>

            <figure className="mt-8 border-t border-ink/15 pt-6">
              <div className="flex gap-0.5 text-ember" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((i) => (
                  <StarIcon key={i} className="h-3 w-3" />
                ))}
              </div>
              <blockquote className="mt-2 max-w-[40ch] text-[15px] leading-snug">
                “Ordered one bottle to test it. Two weeks later there are three in the cupboard and I am rationing the
                last one.”
              </blockquote>
              <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">
                Nadia R. · verified buyer · batch 012
              </figcaption>
            </figure>

            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-ink/15 pt-5">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">Batch</dt>
                <dd className="mt-1 font-display text-lg uppercase tracking-tightest">014 · 400 bottles</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">Bottle</dt>
                <dd className="mt-1 font-display text-lg uppercase tracking-tightest">Glass · recyclable</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* related */}
      <section className="wrap mt-20">
        <div className="flex items-end justify-between gap-6 border-b border-ink pb-4">
          <h2 className="text-[11vw] leading-[0.82] tracking-tightest sm:text-[44px]">Goes with</h2>
          <Link to="/shop" className="eyebrow link-underline mb-1 text-ink/60 hover:text-ink">
            Shop all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-3">
          {related.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </section>

      {/* mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/15 bg-paper/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-[13px] uppercase tracking-tightest">{product.name}</p>
            <p className="font-mono text-[11px] text-ink/55">{price(variant.price)}</p>
          </div>
          <button type="button" onClick={addToBag} className="btn-solid ml-auto flex-1 justify-center">
            Add to bag
            <ArrowIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
