import { Router } from 'express';
import type { MenuService } from './menu.service.js';
import { createMenuController } from './menu.controller.js';

export function createMenuRouter(service: MenuService): Router {
  const router = Router();
  const controller = createMenuController(service);
  router.get('/', controller.list);
  router.get('/:id', controller.get);
  return router;
}
