const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Prices are stored in cents so arithmetic never drifts. */
export const money = (cents: number): string => usd.format(cents / 100);

/** Unit prices read better without cents when the number is round. */
export const price = (cents: number): string =>
  cents % 100 === 0 ? `$${cents / 100}` : money(cents);

export const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count === 1 ? one : many}`;
