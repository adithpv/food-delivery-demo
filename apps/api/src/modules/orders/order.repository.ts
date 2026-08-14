import type {
  OrderStatus as PrismaOrderStatus,
  Prisma,
  PrismaClient,
} from '@prisma/client';

export interface PricedMenuItem {
  id: string;
  name: string;
  isAvailable: boolean;
  price: string;
}

export interface CalculatedOrderItem {
  menuItemId: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
}

export interface CreateOrderRecord {
  customerName: string;
  deliveryAddress: string;
  phoneNumber: string;
  totalAmount: string;
  items: CalculatedOrderItem[];
}

const orderInclude = {
  items: {
    include: {
      menuItem: { select: { name: true, imageUrl: true } },
    },
  },
} satisfies Prisma.OrderInclude;

type PrismaOrderWithItems = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

export interface OrderView {
  id: string;
  customerName: string;
  deliveryAddress: string;
  phoneNumber: string;
  status: PrismaOrderStatus;
  totalAmount: string;
  createdAt: Date;
  updatedAt: Date;
  items: Array<{
    id: string;
    menuItemId: string;
    name: string;
    imageUrl: string;
    quantity: number;
    unitPrice: string;
    subtotal: string;
  }>;
}

export interface OrderRepository {
  findMenuItems(ids: string[]): Promise<PricedMenuItem[]>;
  create(data: CreateOrderRecord): Promise<OrderView>;
  list(): Promise<OrderView[]>;
  findById(id: string): Promise<OrderView | null>;
  updateStatus(id: string, status: PrismaOrderStatus): Promise<OrderView>;
  delete(id: string): Promise<void>;
}

function toOrderView(order: PrismaOrderWithItems): OrderView {
  return {
    ...order,
    totalAmount: order.totalAmount.toFixed(2),
    items: order.items.map((item) => ({
      id: item.id,
      menuItemId: item.menuItemId,
      name: item.menuItem.name,
      imageUrl: item.menuItem.imageUrl,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toFixed(2),
      subtotal: item.subtotal.toFixed(2),
    })),
  };
}

export class PrismaOrderRepository implements OrderRepository {
  constructor(private readonly client: PrismaClient) {}

  async findMenuItems(ids: string[]): Promise<PricedMenuItem[]> {
    const items = await this.client.menuItem.findMany({
      where: { id: { in: ids } },
    });
    return items.map((item) => ({
      id: item.id,
      name: item.name,
      isAvailable: item.isAvailable,
      price: item.price.toFixed(2),
    }));
  }

  async create(data: CreateOrderRecord): Promise<OrderView> {
    const order = await this.client.$transaction(async (transaction) =>
      transaction.order.create({
        data: {
          customerName: data.customerName,
          deliveryAddress: data.deliveryAddress,
          phoneNumber: data.phoneNumber,
          totalAmount: data.totalAmount,
          items: { create: data.items },
        },
        include: orderInclude,
      }),
    );
    return toOrderView(order);
  }

  async list(): Promise<OrderView[]> {
    const orders = await this.client.order.findMany({
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
    return orders.map(toOrderView);
  }

  async findById(id: string): Promise<OrderView | null> {
    const order = await this.client.order.findUnique({
      where: { id },
      include: orderInclude,
    });
    return order ? toOrderView(order) : null;
  }

  async updateStatus(
    id: string,
    status: PrismaOrderStatus,
  ): Promise<OrderView> {
    return toOrderView(
      await this.client.order.update({
        where: { id },
        data: { status },
        include: orderInclude,
      }),
    );
  }

  async delete(id: string): Promise<void> {
    await this.client.order.delete({ where: { id } });
  }
}
