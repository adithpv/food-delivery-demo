import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MenuPage } from './MenuPage';
import { CartPage } from './CartPage';
import { renderApp } from '../test/render';

const menu = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    name: 'Margherita Pizza',
    description: 'Tomato and mozzarella',
    price: '299.00',
    imageUrl: '/pizza.jpg',
    isAvailable: true,
  },
];

afterEach(() => vi.unstubAllGlobals());
describe('menu and cart journey', () => {
  it('renders the menu, adds an item, and changes quantity', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, data: menu }),
      }),
    );
    const user = userEvent.setup();
    renderApp(
      <Routes>
        <Route index element={<MenuPage />} />
        <Route path="cart" element={<CartPage />} />
      </Routes>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Margherita Pizza' }),
    ).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Add to order' }));
    await user.click(screen.getByRole('link', { name: /view order/i }));
    expect(screen.getByText('Nearly dinner.')).toBeVisible();
    await user.click(
      screen.getByRole('button', { name: /increase margherita pizza/i }),
    );
    expect(
      screen.getByLabelText('Margherita Pizza quantity'),
    ).toHaveTextContent('2');
    await user.click(
      screen.getByRole('button', { name: /decrease margherita pizza/i }),
    );
    expect(
      screen.getByLabelText('Margherita Pizza quantity'),
    ).toHaveTextContent('1');
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText('Your order is empty')).toBeVisible();
  });

  it('shows a useful menu failure state', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    renderApp(<MenuPage />);
    expect(await screen.findByText('Our menu took a detour')).toBeVisible();
  });
});
