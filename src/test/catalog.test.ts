import { describe, expect, it } from 'vitest';
import { products } from '../data/products';
import { filterProducts } from '../lib/catalog';

describe('filterProducts', () => {
  it('returns everything by default', () => {
    expect(filterProducts(products, {})).toHaveLength(products.length);
  });

  it('filters by category', () => {
    const sauces = filterProducts(products, { category: 'sauces' });
    expect(sauces.length).toBeGreaterThan(0);
    expect(sauces.every((p) => p.category === 'sauces')).toBe(true);
  });

  it('filters by exact heat', () => {
    const hottest = filterProducts(products, { heat: 5 });
    expect(hottest.length).toBeGreaterThan(0);
    expect(hottest.every((p) => p.heat === 5)).toBe(true);
  });

  it('sorts by heat and price', () => {
    const byHeat = filterProducts(products, { sort: 'heat-desc' });
    expect(byHeat[0].heat).toBe(5);
    const byPrice = filterProducts(products, { sort: 'price-asc' });
    expect(byPrice[0].slug).toBe('smoked-salt');
  });

  it('does not mutate the source list', () => {
    const snapshot = products.map((p) => p.slug);
    filterProducts(products, { sort: 'price-desc' });
    expect(products.map((p) => p.slug)).toEqual(snapshot);
  });
});
