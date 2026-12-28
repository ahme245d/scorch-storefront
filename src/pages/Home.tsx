import { Link } from 'react-router-dom';
import { heatLabels, products, type Heat } from '../data/products';
import { asset, srcSetFor } from '../lib/images';
import { price } from '../lib/format';
import { fromPrice } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { Marquee } from '../components/Marquee';
import { Reveal } from '../components/Reveal';
import { HeatMeter } from '../components/HeatMeter';
import { ArrowIcon, StarIcon } from '../components/Icons';

const reviews = [
  {
    quote: 'Reaper Hour ruined every other hot sauce for me. I have four bottles in the cupboard and one at work.',
    name: 'Dina F.',
    detail: 'Cairo · verified buyer',
  },
  {
    quote: 'Bought the kit as a gift, then bought a second kit because I did not want to give the first one away.',
    name: 'Marcus L.',
    detail: 'Berlin · verified buyer',
  },
  {
    quote: 'Blackout is the only chilli sauce my kids will eat. That is either a win or a problem.',
    name: 'Hala S.',
    detail: 'Alexandria · verified buyer',
  },
];

export function Home() {
  const line = products.filter((p) => p.category === 'sauces');
  const kit = products.find((p) => p.slug === 'heat-kit')!;
  const heatCounts = ([1, 2, 3, 4, 5] as Heat[]).map((heat) => ({
    heat,
    count: products.filter((p) => p.heat === heat).length,
  }));

  return (
    <div>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden border-b border-ink/10">
        <div className="wrap relative pb-10 pt-8 sm:pb-14 sm:pt-12">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 animate-pulse rounded-full bg-ember" />
            <p className="eyebrow text-ink/60">Batch 014 bottled this week — 400 bottles, no restock</p>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch lg:gap-10">
            <div className="contents lg:flex lg:flex-col lg:justify-between lg:gap-10">
              <h1 className="order-1 relative z-10 font-display text-[15.5vw] uppercase leading-[0.80] tracking-tightest sm:text-[13vw] lg:text-[7.8vw]">
                <span className="block">Hot sauce</span>
                <span className="block">that bites</span>
                <span className="block text-transparent [-webkit-text-stroke:2px_#14110E] sm:[-webkit-text-stroke:3px_#14110E]">
                  back.
                </span>
              </h1>

              <div className="order-3 flex flex-col gap-5 lg:order-2">
                <p className="max-w-[40ch] text-[15px] leading-relaxed text-ink/70 sm:text-[17px]">
                  Six small-batch bottles out of a kitchen in Cairo. Real fruit, real chillies, nothing to hide behind.
                  Built for eggs, wings, and the friend who says they can handle it.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link to="/shop" className="btn-solid group">
                    Shop the line
                    <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <Link to="/about" className="btn-outline">
                    Our story
                  </Link>
                </div>
              </div>
            </div>

            <div className="order-2 flex items-end justify-center lg:order-none lg:justify-end">
              <img
                src={asset('/img/hero-bottle.webp')}
                alt="Bottle of Reaper Hour, the hottest sauce in the Scorch line"
                width={900}
                height={2030}
                fetchPriority="high"
                className="w-[62vw] max-w-[290px] drop-shadow-[0_28px_36px_rgba(20,17,14,0.25)] sm:max-w-[340px] lg:w-[24vw] lg:max-w-[380px]"
              />
            </div>
          </div>

          <dl className="relative z-10 mt-10 grid grid-cols-3 gap-4 border-t border-ink/15 pt-5 sm:mt-14">
            {[
              ['6', 'bottles in the line'],
              ['400', 'bottles per batch'],
              ['1,265', 'reviews, 4.9 avg'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-display text-2xl leading-none tracking-tightest sm:text-4xl">{value}</dt>
                <dd className="mt-1.5 font-mono text-[10px] uppercase leading-tight tracking-[0.14em] text-ink/50">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Marquee
        items={['Free shipping over $40', 'Bottled in Cairo', 'No preservatives', 'Batch 014 is live', 'Six bottles, one ladder']}
        className="border-b border-ink bg-ink text-lime"
      />

      {/* ---------- the line ---------- */}
      <section className="wrap pt-14 sm:pt-20">
        <Reveal className="flex items-end justify-between gap-6 border-b border-ink pb-4">
          <h2 className="text-[13vw] leading-[0.82] tracking-tightest sm:text-[64px]">The line</h2>
          <Link to="/shop" className="eyebrow link-underline mb-1 shrink-0 text-ink/70 hover:text-ink">
            All {products.length} products
          </Link>
        </Reveal>

        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-3">
          {line.map((product, index) => (
            <Reveal key={product.slug} delay={index * 60}>
              <ProductCard product={product} priority={index < 2} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- heat ladder ---------- */}
      <section className="wrap mt-20 sm:mt-28">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <h2 className="text-[12vw] leading-[0.82] tracking-tightest sm:text-[56px]">
              Find your
              <br />
              ceiling.
            </h2>
            <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-ink/65">
              Heat is not a personality. Start at two, work up, and keep a glass of milk nearby. Every bottle carries
              its number on the label so nobody has to guess.
            </p>
            <Link to="/about#heat" className="btn-outline mt-6">
              Read the heat guide
            </Link>
          </Reveal>

          <Reveal delay={120}>
            <ul className="border-t border-ink">
              {heatCounts.map(({ heat, count }) => (
                <li key={heat} className="border-b border-ink">
                  <Link
                    to={`/shop?heat=${heat}`}
                    className="group flex items-center gap-4 py-4 transition-colors hover:bg-ink hover:text-paper sm:gap-8 sm:py-5"
                  >
                    <span className="w-10 font-display text-3xl leading-none tracking-tightest sm:w-14 sm:text-4xl">
                      {heat}
                    </span>
                    <span className="flex-1">
                      <span className="block font-display text-lg uppercase leading-none tracking-tightest sm:text-2xl">
                        {heatLabels[heat]}
                      </span>
                      <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.16em] opacity-50">
                        {count} {count === 1 ? 'product' : 'products'}
                      </span>
                    </span>
                    <HeatMeter heat={heat} className="hidden sm:flex" />
                    <ArrowIcon className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ---------- story ---------- */}
      <section className="mt-20 bg-bone sm:mt-28">
        <div className="wrap grid gap-8 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <img
              src={asset('/img/ember-2.webp')}
              srcSet={srcSetFor('/img/ember-2.webp')}
              sizes="(min-width: 1024px) 45vw, 92vw"
              alt="Ember bottle lit against a dark background"
              width={1400}
              height={1750}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/50">
              Batch 004 · Ember · 3,500 SHU
            </p>
          </Reveal>
          <Reveal delay={100} className="flex flex-col justify-center">
            <p className="eyebrow text-ember">Since 2021</p>
            <h2 className="mt-4 text-[12vw] leading-[0.82] tracking-tightest sm:text-[56px]">
              Not a sauce
              <br />
              company.
              <br />
              A batch company.
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/70">
              <p>
                We cook in 400-bottle batches because that is the most a person can taste, adjust and bottle without
                cutting corners. When a batch is gone, it is gone until the chillies tell us otherwise.
              </p>
              <p>
                No gums, no dyes, no "natural flavour". If it is in the bottle, it is on the label.
              </p>
            </div>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/20 pt-5">
              {[
                ['400', 'bottles a batch'],
                ['6', 'chilli varieties'],
                ['0', 'preservatives'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-display text-3xl leading-none tracking-tightest">{value}</dt>
                  <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">{label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ---------- kit banner ---------- */}
      <section className="on-dark bg-ink text-paper">
        <div className="wrap grid items-center gap-8 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <Reveal>
            <img
              src={asset(kit.images[0].src)}
              srcSet={srcSetFor(kit.images[0].src)}
              sizes="(min-width: 1024px) 50vw, 92vw"
              alt={kit.images[0].alt}
              width={1400}
              height={1750}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
          </Reveal>
          <Reveal delay={100}>
            <p className="eyebrow text-lime">The shortcut</p>
            <h2 className="mt-4 text-[13vw] leading-[0.82] tracking-tightest sm:text-[64px]">
              Three
              <br />
              bottles.
              <br />
              One ladder.
            </h2>
            <p className="mt-5 max-w-[36ch] text-[15px] leading-relaxed text-paper/70">
              Ember to start, Mango Static for the middle, Reaper Hour for the people who ask for it. Boxed with a heat
              guide card, shipped in recycled pulp.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link to={`/product/${kit.slug}`} className="btn-lime group">
                Take the kit — {price(fromPrice(kit))}
                <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/40">Saves $6</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- reviews ---------- */}
      <section className="wrap pt-14 sm:pt-20">
        <Reveal className="flex items-end justify-between gap-6 border-b border-ink pb-4">
          <h2 className="text-[11vw] leading-[0.82] tracking-tightest sm:text-[48px]">Word of mouth</h2>
          <p className="eyebrow mb-1 text-ink/50">4.9 average · 1,265 reviews</p>
        </Reveal>
        <div className="grid gap-x-4 gap-y-8 pt-8 sm:grid-cols-3">
          {reviews.map((review, index) => (
            <Reveal key={review.name} delay={index * 80} className="flex flex-col justify-between gap-6">
              <div>
                <div className="flex gap-0.5 text-ember" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <StarIcon key={i} className="h-3 w-3" />
                  ))}
                </div>
                <p className="mt-3 text-[16px] leading-snug">“{review.quote}”</p>
              </div>
              <div>
                <p className="font-display text-[13px] uppercase tracking-tightest">{review.name}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">{review.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
