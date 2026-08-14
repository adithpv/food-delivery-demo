import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MenuPage } from './MenuPage';
import { CartPage } from './CartPage';
import { CheckoutPage } from './CheckoutPage';
import { ConfirmationPage } from './ConfirmationPage';
import { renderApp } from '../test/render';

const item = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Pasta',
  description: 'Tomato pasta',
  price: '279.00',
  imageUrl: '/pasta.jpg',
  isAvailable: true,
};
const order = {
  id: '22222222-2222-4222-8222-222222222222',
  customerName: 'John Doe',
  deliveryAddress: '123 Main Street',
  phoneNumber: '+919876543210',
  status: 'RECEIVED',
  totalAmount: '279.00',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  items: [
    {
      id: 'line-1',
      menuItemId: item.id,
      name: item.name,
      imageUrl: item.imageUrl,
      quantity: 1,
      unitPrice: '279.00',
      subtotal: '279.00',
    },
  ],
};

afterEach(() => vi.unstubAllGlobals());

async function reachCheckout(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('heading', { name: 'Pasta' });
  await user.click(screen.getByRole('button', { name: 'Add to order' }));
  await user.click(screen.getByRole('link', { name: /view order/i }));
  await user.click(screen.getByRole('link', { name: /continue to checkout/i }));
}

describe('checkout', () => {
  it('shows field errors and completes checkout', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true, data: [item] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ success: true, data: order }),
      });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderApp(
      <Routes>
        <Route index element={<MenuPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders/:id/confirmation" element={<ConfirmationPage />} />
      </Routes>,
    );
    await reachCheckout(user);
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(
      await screen.findByText('Please enter your full name'),
    ).toBeVisible();
    await user.type(screen.getByLabelText('Full name'), 'John Doe');
    await user.type(
      screen.getByLabelText('Delivery address'),
      '123 Main Street',
    );
    await user.type(screen.getByLabelText('Phone number'), '+919876543210');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByText('You’re all set.')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/orders'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('surfaces an order creation failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ success: true, data: [item] }),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 409,
          json: () =>
            Promise.resolve({
              success: false,
              error: { code: 'MENU_ITEM_UNAVAILABLE', message: 'Unavailable' },
            }),
        }),
    );
    const user = userEvent.setup();
    renderApp(
      <Routes>
        <Route index element={<MenuPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
      </Routes>,
    );
    await reachCheckout(user);
    await user.type(screen.getByLabelText('Full name'), 'John Doe');
    await user.type(
      screen.getByLabelText('Delivery address'),
      '123 Main Street',
    );
    await user.type(screen.getByLabelText('Phone number'), '+919876543210');
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'couldn’t place your order',
    );
  });
});
