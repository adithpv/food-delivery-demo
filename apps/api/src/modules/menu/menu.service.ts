import { NotFoundError } from '../../lib/errors.js';
import type { MenuRepository } from './menu.repository.js';

export class MenuService {
  constructor(private readonly repository: MenuRepository) {}

  list() {
    return this.repository.list();
  }

  async get(id: string) {
    const item = await this.repository.findById(id);
    if (!item) throw new NotFoundError('Menu item');
    return item;
  }
}
