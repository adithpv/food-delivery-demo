import type { RequestHandler } from 'express';
import type { CreateOrderInput, UpdateOrderInput } from '@food-delivery/shared';
import { z } from 'zod';
import { AppError } from '../../lib/errors.js';
import type { OrderService } from './order.service.js';

const idSchema = z.uuid();

function parseId(value: string | string[] | undefined): string {
  const result = idSchema.safeParse(value);
  if (!result.success)
    throw new AppError(400, 'INVALID_ID', 'Invalid order ID');
  return result.data;
}

export function createOrderController(service: OrderService) {
  const create: RequestHandler = async (request, response, next) => {
    try {
      const order = await service.create(request.body as CreateOrderInput);
      response.status(201).json({ success: true, data: order });
    } catch (error) {
      next(error);
    }
  };

  const list: RequestHandler = async (_request, response, next) => {
    try {
      response.json({ success: true, data: await service.list() });
    } catch (error) {
      next(error);
    }
  };

  const get: RequestHandler = async (request, response, next) => {
    try {
      response.json({
        success: true,
        data: await service.get(parseId(request.params.id)),
      });
    } catch (error) {
      next(error);
    }
  };

  const update: RequestHandler = async (request, response, next) => {
    try {
      const { status } = request.body as UpdateOrderInput;
      response.json({
        success: true,
        data: await service.updateStatus(parseId(request.params.id), status),
      });
    } catch (error) {
      next(error);
    }
  };

  const remove: RequestHandler = async (request, response, next) => {
    try {
      await service.delete(parseId(request.params.id));
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  return { create, list, get, update, remove };
}
