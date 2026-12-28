import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider } from '../store/cart';
import { WishlistProvider } from '../store/wishlist';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import { Checkout } from '../pages/Checkout';
import { products } from '../data/products';

const ember = products.find((p) => p.slug === 'ember')!;

function seedCart() {
  localStorage.setItem(
    'scorch.cart.v1',
    JSON.stringify([{ key: 'ember:ember-150', slug: 'ember', variantId: 'ember-150', qty: 1 }]),
  );
}

function renderCheckout() {
  seedCart();
  return render(
    <MemoryRouter initialEntries={['/checkout']}>
      <CartProvider>
        <WishlistProvider>
          <Checkout />
        </WishlistProvider>
      </CartProvider>
    </MemoryRouter>,
  );
}

describe('Checkout', () => {
  it('shows the order summary with the seeded line', () => {
    renderCheckout();
    expect(screen.getByRole('heading', { name: /almost hot/i })).toBeInTheDocument();
    expect(screen.getByText(ember.name)).toBeInTheDocument();
  });

  it('blocks submission and explains every missing field', async () => {
    const user = userEvent.setup();
    renderCheckout();
    await user.click(screen.getByRole('button', { name: /^pay/i }));
    expect(await screen.findByText(/enter your email so we can send the receipt/i)).toBeInTheDocument();
    expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/card number is required/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('reports a card number that fails the checksum', async () => {
    const user = userEvent.setup();
    renderCheckout();
    await user.type(screen.getByLabelText('Email'), 'ahmed@example.com');
    await user.type(screen.getByLabelText('First name'), 'Ahmed');
    await user.type(screen.getByLabelText('Last name'), 'Mohamed');
    await user.type(screen.getByLabelText('Street address'), '12 Nile Street');
    await user.type(screen.getByLabelText('City'), 'Cairo');
    await user.type(screen.getByLabelText('Postal code'), '11511');
    await user.type(screen.getByLabelText('Name on card'), 'Ahmed Mohamed');
    await user.type(screen.getByLabelText('Card number'), '4242424242424241');
    await user.type(screen.getByLabelText('Expiry (MM/YY)'), '0929');
    await user.type(screen.getByLabelText('CVC'), '123');
    await user.click(screen.getByRole('button', { name: /^pay/i }));
    expect(await screen.findByText(/does not check out/i)).toBeInTheDocument();
  });
});
