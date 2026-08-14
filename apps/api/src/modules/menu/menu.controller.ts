import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../../lib/errors.js';
import type { MenuService } from './menu.service.js';

const idSchema = z.uuid();

export function createMenuController(service: MenuService) {
  const list: RequestHandler = async (_request, response, next) => {
    try {
      response.json({ success: true, data: await service.list() });
    } catch (error) {
      next(error);
    }
  };

  const get: RequestHandler = async (request, response, next) => {
    try {
      const result = idSchema.safeParse(request.params.id);
      if (!result.success)
        throw new AppError(400, 'INVALID_ID', 'Invalid menu item ID');
      response.json({ success: true, data: await service.get(result.data) });
    } catch (error) {
      next(error);
    }
  };

  return { list, get };
}
