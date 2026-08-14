import { createOrderSchema, updateOrderSchema } from '@food-delivery/shared';
import { Router } from 'express';
import { validateBody } from '../../middleware/validate.js';
import { createOrderController } from './order.controller.js';
import type { OrderService } from './order.service.js';

export function createOrderRouter(service: OrderService): Router {
  const router = Router();
  const controller = createOrderController(service);
  router.post('/', validateBody(createOrderSchema), controller.create);
  router.get('/', controller.list);
  router.get('/:id', controller.get);
  router.patch('/:id', validateBody(updateOrderSchema), controller.update);
  router.delete('/:id', controller.remove);
  return router;
}
