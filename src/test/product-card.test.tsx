import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { products } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { CartDrawer } from '../components/CartDrawer';
import { renderWithProviders } from './render';

const ember = products.find((p) => p.slug === 'ember')!;

describe('ProductCard', () => {
  it('shows the name, flavour and starting price', () => {
    renderWithProviders(<ProductCard product={ember} />);
    expect(screen.getByRole('heading', { name: 'Ember' })).toBeInTheDocument();
    expect(screen.getByText('Smoked chipotle + coffee')).toBeInTheDocument();
    expect(screen.getByText('$14')).toBeInTheDocument();
  });

  it('links to the product page', () => {
    renderWithProviders(<ProductCard product={ember} />);
    const links = screen.getAllByRole('link', { name: /ember/i });
    expect(links[0]).toHaveAttribute('href', '/product/ember');
  });

  it('adds the default variant to the cart from the quick-add button', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <ProductCard product={ember} />
        <CartDrawer />
      </>,
    );
    await user.click(screen.getByRole('button', { name: /add ember, 150 ml, to cart/i }));
    expect(await screen.findByRole('dialog', { name: /your cart/i })).toBeInTheDocument();
    expect(screen.getAllByText('Ember').length).toBeGreaterThan(0);
  });

  it('toggles the wishlist', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={ember} />);
    const heart = screen.getByRole('button', { name: /save ember to wishlist/i });
    await user.click(heart);
    expect(screen.getByRole('button', { name: /remove ember from wishlist/i })).toHaveAttribute('aria-pressed', 'true');
  });
});
