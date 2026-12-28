export interface CheckoutValues {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  cardName: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export const digitsOnly = (value: string): string => value.replace(/\D/g, '');

/** Luhn checksum: catches most mistyped card numbers before a demo order goes through. */
export const luhnValid = (value: string): boolean => {
  const digits = digitsOnly(value);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
};

/** Accepts MM/YY and rejects anything that is not a future month. */
export const expiryValid = (value: string, now = new Date()): boolean => {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const endOfMonth = new Date(year, month, 1);
  return endOfMonth > now;
};

export const formatCardNumber = (value: string): string =>
  digitsOnly(value).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

export const formatExpiry = (value: string): string => {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

export function validateCheckout(values: CheckoutValues, now = new Date()): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!values.email.trim()) errors.email = 'Enter your email so we can send the receipt.';
  else if (!EMAIL.test(values.email.trim())) errors.email = 'That email looks off. Check it?';

  if (!values.firstName.trim()) errors.firstName = 'First name is required.';
  if (!values.lastName.trim()) errors.lastName = 'Last name is required.';
  if (!values.address.trim()) errors.address = 'Street address is required.';
  if (!values.city.trim()) errors.city = 'City is required.';
  if (!values.postalCode.trim()) errors.postalCode = 'Postal code is required.';
  if (!values.country.trim()) errors.country = 'Pick a country.';

  if (!values.cardName.trim()) errors.cardName = 'Name on card is required.';
  if (!digitsOnly(values.cardNumber)) errors.cardNumber = 'Card number is required.';
  else if (!luhnValid(values.cardNumber)) errors.cardNumber = 'That card number does not check out.';
  if (!values.cardExpiry.trim()) errors.cardExpiry = 'Expiry is required.';
  else if (!expiryValid(values.cardExpiry, now)) errors.cardExpiry = 'Use a future date, MM/YY.';
  if (!/^\d{3,4}$/.test(values.cardCvc.trim())) errors.cardCvc = 'CVC is 3 or 4 digits.';

  return errors;
}
