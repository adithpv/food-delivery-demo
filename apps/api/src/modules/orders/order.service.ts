import type { CreateOrderInput, OrderStatus } from '@food-delivery/shared';
import { AppError, ConflictError, NotFoundError } from '../../lib/errors.js';
import type {
  CalculatedOrderItem,
  OrderRepository,
  OrderView,
} from './order.repository.js';

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  RECEIVED: 'PREPARING',
  PREPARING: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

function moneyToMinorUnits(value: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value);
  if (!match?.[1]) throw new Error('Invalid stored monetary value');
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

function minorUnitsToMoney(value: number): string {
  return (value / 100).toFixed(2);
}

export type StatusUpdatedHandler = (order: OrderView) => void;

export class OrderService {
  constructor(
    private readonly repository: OrderRepository,
    private readonly onStatusUpdated: StatusUpdatedHandler = () => undefined,
    private readonly onOrderCreated: (order: OrderView) => void = () =>
      undefined,
  ) {}

  async create(input: CreateOrderInput): Promise<OrderView> {
    const quantities = new Map<string, number>();
    for (const item of input.items) {
      const quantity = (quantities.get(item.menuItemId) ?? 0) + item.quantity;
      if (quantity > 20) {
        throw new AppError(
          422,
          'QUANTITY_LIMIT_EXCEEDED',
          'Quantity cannot exceed 20',
        );
      }
      quantities.set(item.menuItemId, quantity);
    }

    const menuItems = await this.repository.findMenuItems([
      ...quantities.keys(),
    ]);
    if (menuItems.length !== quantities.size) {
      throw new AppError(
        422,
        'INVALID_MENU_ITEM',
        'One or more menu items do not exist',
      );
    }

    const unavailable = menuItems.find((item) => !item.isAvailable);
    if (unavailable) {
      throw new ConflictError(
        'MENU_ITEM_UNAVAILABLE',
        `${unavailable.name} is currently unavailable`,
      );
    }

    let totalMinorUnits = 0;
    const items: CalculatedOrderItem[] = menuItems.map((menuItem) => {
      const quantity = quantities.get(menuItem.id);
      if (quantity === undefined)
        throw new Error('Validated menu item is missing a quantity');
      const unitPriceMinor = moneyToMinorUnits(menuItem.price);
      const subtotalMinor = unitPriceMinor * quantity;
      totalMinorUnits += subtotalMinor;
      return {
        menuItemId: menuItem.id,
        quantity,
        unitPrice: minorUnitsToMoney(unitPriceMinor),
        subtotal: minorUnitsToMoney(subtotalMinor),
      };
    });

    const order = await this.repository.create({
      customerName: input.customer.name,
      deliveryAddress: input.customer.address,
      phoneNumber: input.customer.phone,
      totalAmount: minorUnitsToMoney(totalMinorUnits),
      items,
    });
    this.onOrderCreated(order);
    return order;
  }

  list(): Promise<OrderView[]> {
    return this.repository.list();
  }

  async get(id: string): Promise<OrderView> {
    const order = await this.repository.findById(id);
    if (!order) throw new NotFoundError('Order');
    return order;
  }

  async updateStatus(
    id: string,
    requestedStatus: OrderStatus,
  ): Promise<OrderView> {
    const order = await this.get(id);
    const expectedStatus = nextStatus[order.status];
    if (requestedStatus !== expectedStatus) {
      throw new ConflictError(
        'INVALID_STATUS_TRANSITION',
        `Order cannot transition from ${order.status} to ${requestedStatus}`,
      );
    }

    const updated = await this.repository.updateStatus(id, requestedStatus);
    this.onStatusUpdated(updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.get(id);
    await this.repository.delete(id);
  }
}
