import { expect, test } from '@playwright/test';

const itemId = '11111111-1111-4111-8111-111111111111';
const orderId = '22222222-2222-4222-8222-222222222222';

test('customer can place and track an order', async ({ page }) => {
  const item = {
    id: itemId,
    name: 'Margherita Pizza',
    description: 'Tomato, mozzarella, and basil',
    price: '299.00',
    imageUrl: '/pizza.jpg',
    isAvailable: true,
  };
  const order = {
    id: orderId,
    customerName: 'John Doe',
    deliveryAddress: '123 Main Street',
    phoneNumber: '+919876543210',
    status: 'RECEIVED',
    totalAmount: '598.00',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    items: [
      {
        id: 'line-1',
        menuItemId: itemId,
        name: item.name,
        imageUrl: item.imageUrl,
        quantity: 2,
        unitPrice: '299.00',
        subtotal: '598.00',
      },
    ],
  };
  await page.route('**/api/menu', (route) =>
    route.fulfill({ json: { success: true, data: [item] } }),
  );
  await page.route('**/api/orders', (route) =>
    route.fulfill({ status: 201, json: { success: true, data: order } }),
  );
  await page.route(`**/api/orders/${orderId}`, (route) =>
    route.fulfill({
      json: { success: true, data: { ...order, status: 'PREPARING' } },
    }),
  );

  await page.goto('/');
  await page.getByRole('button', { name: 'Add to order' }).click();
  await page.getByRole('link', { name: /view order/i }).click();
  await page
    .getByRole('button', { name: /increase margherita pizza/i })
    .click();
  await page.getByRole('link', { name: /continue to checkout/i }).click();
  await page.getByLabel('Full name').fill('John Doe');
  await page.getByLabel('Delivery address').fill('123 Main Street');
  await page.getByLabel('Phone number').fill('+919876543210');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('You’re all set.')).toBeVisible();
  await page.getByRole('link', { name: /track your order/i }).click();
  await expect(page.getByText('Preparing', { exact: true })).toBeVisible();
});
