import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { categories, heatLabels, products, type Category, type Heat } from '../data/products';
import { filterProducts, type SortKey } from '../lib/catalog';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

const heatOptions: (Heat | 'all')[] = ['all', 1, 2, 3, 4, 5];

const sorts: { id: SortKey; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'heat-asc', label: 'Heat: low to high' },
  { id: 'heat-desc', label: 'Heat: high to low' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

export function Shop() {
  const [params, setParams] = useSearchParams();
  const rawCategory = params.get('category');
  const rawHeat = params.get('heat');
  const rawSort = params.get('sort');

  const category: Category | 'all' =
    categories.some((c) => c.id === rawCategory) ? (rawCategory as Category) : 'all';
  const heat: Heat | 'all' =
    rawHeat && ['1', '2', '3', '4', '5'].includes(rawHeat) ? (Number(rawHeat) as Heat) : 'all';
  const sort: SortKey = sorts.some((s) => s.id === rawSort) ? (rawSort as SortKey) : 'featured';

  const results = useMemo(() => filterProducts(products, { category, heat, sort }), [category, heat, sort]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all' || (key === 'sort' && value === 'featured')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const active = (category !== 'all' ? 1 : 0) + (heat !== 'all' ? 1 : 0) + (sort !== 'featured' ? 1 : 0);

  return (
    <div className="wrap pb-10">
      <header className="border-b border-ink pb-6 pt-10 sm:pt-14">
        <p className="eyebrow text-ink/50">Shop</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-[16vw] leading-[0.80] tracking-tightest sm:text-[88px]">The shelf</h1>
          <p className="mb-2 max-w-[30ch] text-[14px] leading-relaxed text-ink/60">
            Eight products, six of them hot. Every bottle is from the current batch, priced for a kitchen, not a
            gift shop.
          </p>
        </div>
      </header>

      <div className="sticky top-14 z-30 -mx-4 border-b border-ink/10 bg-paper/95 px-4 py-3 backdrop-blur-sm sm:top-[72px] sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => update('category', 'all')}
              aria-pressed={category === 'all'}
              className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                category === 'all' ? 'border-ink bg-ink text-paper' : 'border-ink/25 hover:border-ink'
              }`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => update('category', c.id)}
                aria-pressed={category === c.id}
                className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  category === c.id ? 'border-ink bg-ink text-paper' : 'border-ink/25 hover:border-ink'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <span aria-hidden="true" className="hidden h-5 w-px bg-ink/15 sm:block" />

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by heat">
            {heatOptions.map((option) => (
              <button
                key={String(option)}
                type="button"
                onClick={() => update('heat', option === 'all' ? 'all' : String(option))}
                aria-pressed={heat === option}
                title={option === 'all' ? 'Any heat' : heatLabels[option]}
                className={`h-7 border px-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  heat === option ? 'border-ember bg-ember text-paper' : 'border-ink/25 hover:border-ink'
                }`}
              >
                {option === 'all' ? 'Heat: any' : option}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">
              {results.length} {results.length === 1 ? 'item' : 'items'}
            </p>
            <label className="sr-only" htmlFor="sort">
              Sort products
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(event) => update('sort', event.target.value)}
              className="border border-ink/25 bg-transparent py-1.5 pl-2 pr-6 font-mono text-[10px] uppercase tracking-[0.12em] focus:border-ink focus:outline-none"
            >
              {sorts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            {active > 0 && (
              <button
                type="button"
                onClick={() => setParams(new URLSearchParams(), { replace: true })}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember underline underline-offset-4"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl uppercase tracking-tightest">Nothing at that heat.</p>
          <p className="mx-auto mt-3 max-w-[34ch] text-[14px] text-ink/60">
            Try a wider filter. Batch 014 is smaller than last time, so some bottles sell out early.
          </p>
          <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="btn-solid mt-6">
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-3">
          {results.map((product, index) => (
            <Reveal key={product.slug} delay={(index % 3) * 60}>
              <ProductCard product={product} priority={index < 3} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
