# SCORCH — storefront

A portfolio storefront for a small-batch hot sauce brand. Bold type, product-first layout, a cart that survives a
refresh, and a checkout that actually validates what you type.

**Stack:** React 18 · TypeScript (strict) · Vite 5 · Tailwind CSS 3 · React Router 6 · Vitest + Testing Library ·
GitHub Actions → GitHub Pages.

## What is in it

- **Home** — oversized display hero, scrolling ticker, six-up product grid, an interactive heat ladder, brand story,
  kit upsell and reviews.
- **Shop** — category chips, heat filter, five sort orders, all mirrored in the URL (`/shop?category=sauces&heat=4`),
  so filtered views are linkable and the back button works.
- **Product** — gallery with thumbnails, size variants with their own price and SKU, heat meter, quantity stepper,
  wishlist, accordions, related products, and a sticky add-to-bag bar on phones.
- **Cart** — slide-over drawer with a free-shipping progress bar plus a full cart page. Persisted in `localStorage`,
  quantity capped at 9 per line.
- **Wishlist** — heart any product; saved per device.
- **Checkout** — contact / delivery / payment in three fieldsets, inline validation (required fields, email shape,
  Luhn card checksum, future expiry), order summary, then an order confirmation with an order number.
  It is a demo: no payment is taken and the note on the page says so.

## Design notes

- Palette: warm bone paper, near-black ink, ember red and a lime accent. Product tiles borrow each bottle's label
  colour so the grid reads as colour blocking.
- Type: Archivo Black for display (uppercase, -0.035em tracking), Inter Tight for body, Space Mono for prices,
  SKUs and small meta. All three are self-hosted woff2 subsets — no external font request, no layout shift.
- Motion: marquee ticker, hover image swap and zoom on cards, scroll-reveal sections, drawer slide. Everything is
  disabled under `prefers-reduced-motion`.
- Accessibility: skip link, real focus rings, focus trap and Escape on the cart dialog, `aria-pressed` on toggles,
  `aria-invalid` + described-by errors on the checkout, labelled inputs, and a live region for quantity changes.
- Performance: two image widths per shot (`700w` / `1400w`) served through `srcset`, lazy loading below the fold,
  ~73 kB gzipped JS and ~7 kB gzipped CSS.

## Product imagery

Every product shot is generated, not stock: `scripts/gen_products.py` (Pillow + numpy) renders each bottle — glass
shading, specular band, cap, printed label with the brand's own typefaces — then composes the studio packshot, a
dark lit shot and a typographic editorial shot. Regenerate with:

```bash
python3 scripts/gen_products.py   # needs pillow + numpy
```

That keeps the whole catalogue on-brand and licensing-clean, and means a new flavour is a few lines of data.

## Scripts

```bash
npm install
npm run dev        # local dev server
npm run lint       # eslint (typescript-eslint + jsx-a11y + react-hooks), zero warnings allowed
npm run typecheck  # tsc --noEmit, strict
npm test           # vitest: cart reducer, catalogue filtering, validation, components, checkout
npm run build      # typecheck → vite build → SPA fallback for GitHub Pages
npm run preview    # serve the production build
npm run shots      # puppeteer screenshots at 1440px and 390px (needs Chrome)
```

## Deploying to GitHub Pages

`vite.config.ts` reads `VITE_BASE_PATH` for the asset base, so a project site works without edits. The workflow in
`.github/workflows/ci.yml` lints, typechecks, tests and builds on every push and pull request, then deploys `dist`
to Pages on `main`. Set **Settings → Pages → Source** to *GitHub Actions* once.

Deep links work because the build writes `dist/404.html` as a copy of `index.html` and ships a `.nojekyll` file.

## Structure

```
src/
  components/   Header, CartDrawer, ProductCard, HeatMeter, Marquee, QuantityStepper, Reveal, Icons
  pages/        Home, Shop, ProductPage, Cart, Checkout, OrderConfirmation, Wishlist, About, NotFound
  store/        cart + wishlist context (reducers exported for tests)
  lib/          format, validation, catalog filtering, image helpers, hooks
  data/         product catalogue
scripts/        image generation, SPA fallback, screenshots
```

## Tests

29 tests across five files: cart reducer (merge, cap, remove, clear, hydrate), catalogue filtering and sorting,
validation (Luhn, expiry, formatting, every required field), product card behaviour (link, quick add, wishlist) and
checkout (summary, blocked submit, checksum failure).
