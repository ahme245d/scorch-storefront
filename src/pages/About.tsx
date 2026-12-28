import { Link } from 'react-router-dom';
import { heatLabels, type Heat } from '../data/products';
import { asset } from '../lib/images';
import { Reveal } from '../components/Reveal';
import { HeatMeter } from '../components/HeatMeter';

export function About() {
  return (
    <div className="pb-6">
      <section className="wrap pt-10 sm:pt-14">
        <p className="eyebrow text-ink/50">About</p>
        <h1 className="mt-3 text-[15vw] leading-[0.80] tracking-tightest sm:text-[96px]">
          Six bottles,
          <br />
          one kitchen,
          <br />
          <span className="text-transparent [-webkit-text-stroke:2px_#14110E] sm:[-webkit-text-stroke:3px_#14110E]">
            no shortcuts.
          </span>
        </h1>
        <div className="mt-8 grid gap-8 border-t border-ink pt-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-ink/70">
            Scorch started in 2021 as a Sunday habit: buy too many chillies at the market, cook them down, give the
            bottles to friends. The friends started asking for more. Then their friends did.
          </p>
          <div className="space-y-4 text-[15px] leading-relaxed text-ink/70">
            <p>
              We still cook in 400-bottle batches, in the same kitchen, with the same rule: if it is in the bottle, it is
              on the label. No gums to thicken it, no dyes to brighten it, no "natural flavour" to cover a shortcut.
            </p>
            <p>
              The line has six sauces and one salt. Every one of them was made to be used, not collected — which is why
              the bottles are priced like groceries and the labels tell you exactly how hot they are.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {['ember-1', 'verde-asesina-1', 'reaper-hour-1'].map((name) => (
          <img
            key={name}
            src={asset(`/img/${name}.webp`)}
            alt=""
            width={1400}
            height={1750}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
          />
        ))}
      </section>

      <section id="heat" className="wrap mt-16 scroll-mt-24 sm:mt-24">
        <Reveal className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow text-ember">Heat guide</p>
            <h2 className="mt-3 text-[12vw] leading-[0.82] tracking-tightest sm:text-[52px]">
              Know
              <br />
              your
              <br />
              number.
            </h2>
            <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-ink/65">
              Scoville numbers are measured, not marketing. Every label carries its rating, and every bottle on the
              shelf carries the same five-step scale.
            </p>
          </div>
          <div className="border-t border-ink">
            {([1, 2, 3, 4, 5] as Heat[]).map((heat) => (
              <div key={heat} className="flex items-center gap-4 border-b border-ink py-5 sm:gap-8">
                <span className="w-10 font-display text-3xl leading-none tracking-tightest sm:w-14 sm:text-4xl">{heat}</span>
                <div className="flex-1">
                  <p className="font-display text-lg uppercase leading-none tracking-tightest sm:text-xl">
                    {heatLabels[heat]}
                  </p>
                  <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">
                    {
                      [
                        'A finishing salt, a gentle warmth. Safe for everyone at the table.',
                        'Everyday heat. Eggs, sandwiches, a whole bowl of rice.',
                        'Proper heat. The point where you notice it before the food.',
                        'Sweat starts. Use a teaspoon, not a pour. Water will not help.',
                        'Sign a waiver. Late, long, and unforgiving. Milk, not water.',
                      ][heat - 1]
                    }
                  </p>
                </div>
                <HeatMeter heat={heat} />
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="shipping" className="mt-16 scroll-mt-24 bg-bone py-14 sm:mt-24 sm:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <h2 className="text-[11vw] leading-[0.82] tracking-tightest sm:text-[48px]">Shipping &amp; returns</h2>
          </Reveal>
          <Reveal delay={80} className="space-y-6 text-[15px] leading-relaxed text-ink/70">
            <div>
              <h3 className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink">Delivery</h3>
              <p>
                Orders leave Cairo within 48 hours, Monday to Thursday. Egypt arrives in 2–4 days, everywhere else in
                5–9. Free over $40, otherwise a flat $5.
              </p>
            </div>
            <div>
              <h3 className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink">Returns</h3>
              <p>
                If a bottle arrives damaged, or it is simply not for you, tell us within 30 days and we will replace or
                refund it. Opened bottles included — we would rather hear the truth than keep the money.
              </p>
            </div>
            <div>
              <h3 className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink">This store</h3>
              <p>
                Scorch is a demo storefront built as a portfolio piece. Nothing is charged, no orders ship, and no data
                leaves your browser beyond the order number on the confirmation screen.
              </p>
            </div>
            <Link to="/shop" className="btn-solid mt-2">
              Shop the line
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
