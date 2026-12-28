import { describe, expect, it } from 'vitest';
import {
  expiryValid,
  formatCardNumber,
  formatExpiry,
  luhnValid,
  validateCheckout,
  type CheckoutValues,
} from '../lib/validation';

const valid: CheckoutValues = {
  email: 'ahmed@example.com',
  firstName: 'Ahmed',
  lastName: 'Mohamed',
  address: '12 Nile Street',
  city: 'Cairo',
  postalCode: '11511',
  country: 'Egypt',
  cardName: 'Ahmed Mohamed',
  cardNumber: '4242 4242 4242 4242',
  cardExpiry: '09/29',
  cardCvc: '123',
};

describe('luhnValid', () => {
  it('accepts a valid test card', () => {
    expect(luhnValid('4242 4242 4242 4242')).toBe(true);
  });
  it('rejects a mistyped number', () => {
    expect(luhnValid('4242 4242 4242 4241')).toBe(false);
    expect(luhnValid('1234')).toBe(false);
  });
});

describe('expiryValid', () => {
  const now = new Date('2026-12-29T00:00:00Z');
  it('accepts a future month', () => {
    expect(expiryValid('09/29', now)).toBe(true);
  });
  it('rejects past dates and bad formats', () => {
    expect(expiryValid('01/25', now)).toBe(false);
    expect(expiryValid('13/29', now)).toBe(false);
    expect(expiryValid('9/29', now)).toBe(false);
  });
});

describe('input formatting', () => {
  it('groups card digits in fours', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('424242424242424299')).toBe('4242 4242 4242 4242');
  });
  it('inserts the expiry slash', () => {
    expect(formatExpiry('0929')).toBe('09/29');
    expect(formatExpiry('09')).toBe('09');
  });
});

describe('validateCheckout', () => {
  it('passes a complete form', () => {
    expect(validateCheckout(valid, new Date('2026-12-29T00:00:00Z'))).toEqual({});
  });

  it('flags every required field on an empty form', () => {
    const errors = validateCheckout({ ...valid, email: '', firstName: '', address: '', cardNumber: '', cardCvc: '' });
    expect(Object.keys(errors).sort()).toEqual(['address', 'cardCvc', 'cardNumber', 'email', 'firstName']);
  });

  it('names the specific problem with a bad email and card', () => {
    const errors = validateCheckout({ ...valid, email: 'ahmed@', cardNumber: '4242 4242 4242 4241' });
    expect(errors.email).toMatch(/email looks off/i);
    expect(errors.cardNumber).toMatch(/does not check out/i);
  });
});
