import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../store/cart';
import { WishlistProvider } from '../store/wishlist';

export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <CartProvider>
        <WishlistProvider>{ui}</WishlistProvider>
      </CartProvider>
    </MemoryRouter>,
  );
}
