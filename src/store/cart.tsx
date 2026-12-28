import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { products, type Product, type Variant } from '../data/products';

export const CART_KEY = 'scorch.cart.v1';
export const MAX_QTY = 9;

export interface CartLine {
  key: string;
  slug: string;
  variantId: string;
  qty: number;
}

export interface CartItem {
  key: string;
  product: Product;
  variant: Variant;
  qty: number;
  lineTotal: number;
}

export type CartAction =
  | { type: 'add'; slug: string; variantId: string; qty?: number }
  | { type: 'setQty'; key: string; qty: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' };

export const lineKey = (slug: string, variantId: string): string => `${slug}:${variantId}`;

export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const key = lineKey(action.slug, action.variantId);
      const existing = state.find((line) => line.key === key);
      if (existing) {
        return state.map((line) =>
          line.key === key ? { ...line, qty: Math.min(MAX_QTY, line.qty + (action.qty ?? 1)) } : line,
        );
      }
      return [...state, { key, slug: action.slug, variantId: action.variantId, qty: Math.min(MAX_QTY, action.qty ?? 1) }];
    }
    case 'setQty':
      return state
        .map((line) => (line.key === action.key ? { ...line, qty: Math.max(0, Math.min(MAX_QTY, action.qty)) } : line))
        .filter((line) => line.qty > 0);
    case 'remove':
      return state.filter((line) => line.key !== action.key);
    case 'clear':
      return [];
    default:
      return state;
  }
}

export function hydrate(lines: CartLine[]): CartItem[] {
  return lines.flatMap((line) => {
    const product = products.find((p) => p.slug === line.slug);
    const variant = product?.variants.find((v) => v.id === line.variantId);
    if (!product || !variant) return [];
    return [{ key: line.key, product, variant, qty: line.qty, lineTotal: variant.price * line.qty }];
  });
}

function readStorage(): CartLine[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is CartLine =>
        typeof line === 'object' &&
        line !== null &&
        typeof (line as CartLine).slug === 'string' &&
        typeof (line as CartLine).variantId === 'string' &&
        typeof (line as CartLine).qty === 'number',
    );
  } catch {
    return [];
  }
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (product: Product, variant: Variant, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  lastAdded: string | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, readStorage);
  const [isOpen, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      /* storage full or blocked: the cart still works for this session */
    }
  }, [lines]);

  const items = useMemo(() => hydrate(lines), [lines]);

  const add = useCallback((product: Product, variant: Variant, qty = 1) => {
    dispatch({ type: 'add', slug: product.slug, variantId: variant.id, qty });
    setLastAdded(`${product.name} · ${variant.label}`);
    setOpen(true);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((total, item) => total + item.qty, 0),
      subtotal: items.reduce((total, item) => total + item.lineTotal, 0),
      add,
      setQty: (key, qty) => dispatch({ type: 'setQty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
      isOpen,
      openCart: () => setOpen(true),
      closeCart: () => setOpen(false),
      lastAdded,
    }),
    [items, isOpen, add, lastAdded],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
