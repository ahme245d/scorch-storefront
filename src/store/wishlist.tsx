import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { products, type Product } from '../data/products';

export const WISHLIST_KEY = 'scorch.wishlist.v1';

interface WishlistValue {
  slugs: string[];
  items: Product[];
  has: (slug: string) => boolean;
  toggle: (slug: string) => void;
}

const WishlistContext = createContext<WishlistValue | null>(null);

function readStorage(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>(readStorage);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(slugs));
    } catch {
      /* ignore */
    }
  }, [slugs]);

  const toggle = useCallback((slug: string) => {
    setSlugs((current) => (current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]));
  }, []);

  const value = useMemo<WishlistValue>(
    () => ({
      slugs,
      items: slugs.flatMap((slug) => products.find((p) => p.slug === slug) ?? []),
      has: (slug) => slugs.includes(slug),
      toggle,
    }),
    [slugs, toggle],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
