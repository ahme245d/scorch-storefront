import { describe, expect, it } from 'vitest';
import { cartReducer, hydrate, lineKey, MAX_QTY, type CartLine } from '../store/cart';

const empty: CartLine[] = [];

describe('cart reducer', () => {
  it('adds a new line', () => {
    const next = cartReducer(empty, { type: 'add', slug: 'ember', variantId: 'ember-150' });
    expect(next).toEqual([{ key: lineKey('ember', 'ember-150'), slug: 'ember', variantId: 'ember-150', qty: 1 }]);
  });

  it('merges a repeat add into the same line', () => {
    const once = cartReducer(empty, { type: 'add', slug: 'ember', variantId: 'ember-150' });
    const twice = cartReducer(once, { type: 'add', slug: 'ember', variantId: 'ember-150', qty: 2 });
    expect(twice).toHaveLength(1);
    expect(twice[0].qty).toBe(3);
  });

  it('keeps variants of the same product apart', () => {
    const one = cartReducer(empty, { type: 'add', slug: 'ember', variantId: 'ember-150' });
    const two = cartReducer(one, { type: 'add', slug: 'ember', variantId: 'ember-250' });
    expect(two).toHaveLength(2);
  });

  it('caps quantity at the maximum', () => {
    const full = cartReducer(empty, { type: 'add', slug: 'ember', variantId: 'ember-150', qty: 99 });
    expect(full[0].qty).toBe(MAX_QTY);
  });

  it('drops a line when quantity reaches zero', () => {
    const one = cartReducer(empty, { type: 'add', slug: 'ember', variantId: 'ember-150' });
    const none = cartReducer(one, { type: 'setQty', key: one[0].key, qty: 0 });
    expect(none).toHaveLength(0);
  });

  it('removes and clears', () => {
    const one = cartReducer(empty, { type: 'add', slug: 'ember', variantId: 'ember-150' });
    expect(cartReducer(one, { type: 'remove', key: one[0].key })).toHaveLength(0);
    expect(cartReducer(one, { type: 'clear' })).toHaveLength(0);
  });
});

describe('hydrate', () => {
  it('joins lines to catalogue data and totals them', () => {
    const items = hydrate([
      { key: lineKey('ember', 'ember-150'), slug: 'ember', variantId: 'ember-150', qty: 2 },
      { key: lineKey('smoked-salt', 'salt-120'), slug: 'smoked-salt', variantId: 'salt-120', qty: 1 },
    ]);
    expect(items).toHaveLength(2);
    expect(items[0].product.name).toBe('Ember');
    expect(items[0].lineTotal).toBe(2800);
    expect(items.reduce((sum, item) => sum + item.lineTotal, 0)).toBe(4000);
  });

  it('drops lines for products or variants that no longer exist', () => {
    const items = hydrate([{ key: 'gone', slug: 'gone', variantId: 'gone', qty: 1 }]);
    expect(items).toHaveLength(0);
  });
});
