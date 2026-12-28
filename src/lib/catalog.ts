import { fromPrice, type Category, type Heat, type Product } from '../data/products';

export type SortKey = 'featured' | 'heat-asc' | 'heat-desc' | 'price-asc' | 'price-desc';

export interface CatalogQuery {
  category?: Category | 'all';
  heat?: Heat | 'all';
  sort?: SortKey;
}

export function filterProducts(list: Product[], query: CatalogQuery): Product[] {
  const { category = 'all', heat = 'all', sort = 'featured' } = query;
  const filtered = list.filter(
    (p) => (category === 'all' || p.category === category) && (heat === 'all' || p.heat === heat),
  );
  switch (sort) {
    case 'heat-asc':
      return [...filtered].sort((a, b) => a.heat - b.heat);
    case 'heat-desc':
      return [...filtered].sort((a, b) => b.heat - a.heat);
    case 'price-asc':
      return [...filtered].sort((a, b) => fromPrice(a) - fromPrice(b));
    case 'price-desc':
      return [...filtered].sort((a, b) => fromPrice(b) - fromPrice(a));
    default:
      return filtered;
  }
}
