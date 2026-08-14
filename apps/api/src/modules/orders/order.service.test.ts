import type { CreateOrderInput } from '@food-delivery/shared';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../lib/errors.js';
import type {
  CreateOrderRecord,
  OrderRepository,
  OrderView,
  PricedMenuItem,
} from './order.repository.js';
import { OrderService } from './order.service.js';

const pizzaId = '11111111-1111-4111-8111-111111111111';
const orderId = '22222222-2222-4222-8222-222222222222';

function orderView(overrides: Partial<OrderView> = {}): OrderView {
  return {
    id: orderId,
    customerName: 'John Doe',
    deliveryAddress: '123 Main Street',
    phoneNumber: '+919876543210',
    status: 'RECEIVED',
    totalAmount: '598.00',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    items: [],
    ...overrides,
  };
}

class FakeOrderRepository implements OrderRepository {
  menuItems: PricedMenuItem[] = [
    { id: pizzaId, name: 'Pizza', isAvailable: true, price: '299.00' },
  ];
  orders = new Map<string, OrderView>();
  createdData?: CreateOrderRecord;

  findMenuItems(ids: string[]) {
    return Promise.resolve(
      this.menuItems.filter((item) => ids.includes(item.id)),
    );
  }

  create(data: CreateOrderRecord) {
    this.createdData = data;
    const order = orderView({ totalAmount: data.totalAmount });
    this.orders.set(order.id, order);
    return Promise.resolve(order);
  }

  list() {
    return Promise.resolve([...this.orders.values()]);
  }

  findById(id: string) {
    return Promise.resolve(this.orders.get(id) ?? null);
  }

  updateStatus(id: string, status: OrderView['status']) {
    const current = this.orders.get(id);
    if (!current) throw new Error('Missing fake order');
    const updated = { ...current, status };
    this.orders.set(id, updated);
    return Promise.resolve(updated);
  }

  delete(id: string) {
    this.orders.delete(id);
    return Promise.resolve();
  }
}

const input: CreateOrderInput = {
  items: [{ menuItemId: pizzaId, quantity: 2 }],
  customer: {
    name: 'John Doe',
    address: '123 Main Street',
    phone: '+919876543210',
  },
};

describe('OrderService', () => {
  it('calculates totals from authoritative menu prices and snapshots unit prices', async () => {
    const repository = new FakeOrderRepository();
    await new OrderService(repository).create(input);

    expect(repository.createdData).toMatchObject({
      totalAmount: '598.00',
      items: [
        {
          menuItemId: pizzaId,
          quantity: 2,
          unitPrice: '299.00',
          subtotal: '598.00',
        },
      ],
    });
  });

  it('consolidates duplicate lines and rejects an aggregate quantity over the limit', async () => {
    const repository = new FakeOrderRepository();
    const service = new OrderService(repository);

    await expect(
      service.create({
        ...input,
        items: [
          { menuItemId: pizzaId, quantity: 11 },
          { menuItemId: pizzaId, quantity: 10 },
        ],
      }),
    ).rejects.toMatchObject({
      code: 'QUANTITY_LIMIT_EXCEEDED',
      statusCode: 422,
    });
  });

  it('rejects missing and unavailable menu items', async () => {
    const missingRepository = new FakeOrderRepository();
    missingRepository.menuItems = [];
    await expect(
      new OrderService(missingRepository).create(input),
    ).rejects.toMatchObject({
      code: 'INVALID_MENU_ITEM',
    });

    const unavailableRepository = new FakeOrderRepository();
    unavailableRepository.menuItems[0]!.isAvailable = false;
    await expect(
      new OrderService(unavailableRepository).create(input),
    ).rejects.toMatchObject({
      code: 'MENU_ITEM_UNAVAILABLE',
      statusCode: 409,
    });
  });

  it('allows only the next order status and publishes successful updates', async () => {
    const repository = new FakeOrderRepository();
    repository.orders.set(orderId, orderView());
    const handler = vi.fn();
    const service = new OrderService(repository, handler);

    await expect(
      service.updateStatus(orderId, 'OUT_FOR_DELIVERY'),
    ).rejects.toMatchObject({
      code: 'INVALID_STATUS_TRANSITION',
    });

    const updated = await service.updateStatus(orderId, 'PREPARING');
    expect(updated.status).toBe('PREPARING');
    expect(handler).toHaveBeenCalledWith(updated);
  });

  it('returns a domain not-found error for an unknown order', async () => {
    await expect(
      new OrderService(new FakeOrderRepository()).get(orderId),
    ).rejects.toBeInstanceOf(AppError);
  });
});
