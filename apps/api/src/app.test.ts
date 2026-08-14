import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApplication } from './app.js';
import type {
  MenuRepository,
  MenuItemView,
} from './modules/menu/menu.repository.js';
import { MenuService } from './modules/menu/menu.service.js';
import type {
  CreateOrderRecord,
  OrderRepository,
  OrderView,
  PricedMenuItem,
} from './modules/orders/order.repository.js';
import { OrderService } from './modules/orders/order.service.js';

const menuItemId = '11111111-1111-4111-8111-111111111111';
const now = new Date('2026-01-01T00:00:00.000Z');

class ApiMenuRepository implements MenuRepository {
  item: MenuItemView = {
    id: menuItemId,
    name: 'Margherita Pizza',
    description: 'Tomato, mozzarella, and basil',
    price: '299.00',
    imageUrl: '/images/margherita-pizza.jpg',
    isAvailable: true,
    createdAt: now,
    updatedAt: now,
  };

  list() {
    return Promise.resolve([this.item]);
  }

  findById(id: string) {
    return Promise.resolve(id === this.item.id ? this.item : null);
  }
}

class ApiOrderRepository implements OrderRepository {
  menuItems: PricedMenuItem[] = [
    {
      id: menuItemId,
      name: 'Margherita Pizza',
      price: '299.00',
      isAvailable: true,
    },
  ];
  orders = new Map<string, OrderView>();

  findMenuItems(ids: string[]) {
    return Promise.resolve(
      this.menuItems.filter((item) => ids.includes(item.id)),
    );
  }

  create(data: CreateOrderRecord) {
    const order: OrderView = {
      id: '22222222-2222-4222-8222-222222222222',
      customerName: data.customerName,
      deliveryAddress: data.deliveryAddress,
      phoneNumber: data.phoneNumber,
      status: 'RECEIVED',
      totalAmount: data.totalAmount,
      createdAt: now,
      updatedAt: now,
      items: data.items.map((item, index) => ({
        id: `line-${index}`,
        ...item,
        name: 'Margherita Pizza',
        imageUrl: '/images/margherita-pizza.jpg',
      })),
    };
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
    const current = this.orders.get(id)!;
    const updated = { ...current, status };
    this.orders.set(id, updated);
    return Promise.resolve(updated);
  }

  delete(id: string) {
    this.orders.delete(id);
    return Promise.resolve();
  }
}

function app() {
  return createApplication(
    { CLIENT_URL: 'http://localhost:5173', NODE_ENV: 'test' },
    {
      menu: new MenuService(new ApiMenuRepository()),
      orders: new OrderService(new ApiOrderRepository()),
    },
  );
}

describe('API', () => {
  it('reports health and returns the menu', async () => {
    await request(app()).get('/health').expect(200, { status: 'ok' });
    const response = await request(app()).get('/api/menu').expect(200);
    expect(response.body.data[0]).toMatchObject({
      name: 'Margherita Pizza',
      price: '299.00',
    });
  });

  it('returns a consistent not-found response', async () => {
    const response = await request(app())
      .get('/api/menu/22222222-2222-4222-8222-222222222222')
      .expect(404);
    expect(response.body).toEqual({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Menu item was not found' },
    });
  });

  it('validates order input and creates a correctly priced order', async () => {
    const invalid = await request(app())
      .post('/api/orders')
      .send({ items: [] })
      .expect(422);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');

    const response = await request(app())
      .post('/api/orders')
      .send({
        items: [{ menuItemId, quantity: 2 }],
        customer: {
          name: 'John Doe',
          address: '123 Main Street',
          phone: '+919876543210',
        },
      })
      .expect(201);
    expect(response.body.data).toMatchObject({
      status: 'RECEIVED',
      totalAmount: '598.00',
    });
  });

  it('rejects invalid identifiers before data access', async () => {
    const response = await request(app())
      .get('/api/orders/not-a-uuid')
      .expect(400);
    expect(response.body.error.code).toBe('INVALID_ID');
  });
});
