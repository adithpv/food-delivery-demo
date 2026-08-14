import type { PrismaClient } from '@prisma/client';

export interface MenuItemView {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuRepository {
  list(): Promise<MenuItemView[]>;
  findById(id: string): Promise<MenuItemView | null>;
}

export class PrismaMenuRepository implements MenuRepository {
  constructor(private readonly client: PrismaClient) {}

  async list(): Promise<MenuItemView[]> {
    const items = await this.client.menuItem.findMany({
      orderBy: { name: 'asc' },
    });
    return items.map((item) => ({ ...item, price: item.price.toFixed(2) }));
  }

  async findById(id: string): Promise<MenuItemView | null> {
    const item = await this.client.menuItem.findUnique({ where: { id } });
    return item ? { ...item, price: item.price.toFixed(2) } : null;
  }
}
