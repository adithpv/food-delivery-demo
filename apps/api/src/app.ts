import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Environment } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { requestLogger } from './middleware/request-logger.js';
import { createMenuRouter } from './modules/menu/menu.routes.js';
import type { MenuService } from './modules/menu/menu.service.js';
import { createOrderRouter } from './modules/orders/order.routes.js';
import type { OrderService } from './modules/orders/order.service.js';

export interface ApplicationServices {
  menu: MenuService;
  orders: OrderService;
}

export function createApplication(
  environment: Pick<Environment, 'CLIENT_URL' | 'NODE_ENV'>,
  services: ApplicationServices,
): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: environment.CLIENT_URL }));
  app.use(express.json({ limit: '100kb' }));
  if (environment.NODE_ENV !== 'test') app.use(requestLogger);

  app.get('/health', (_request, response) => response.json({ status: 'ok' }));
  app.use('/api/menu', createMenuRouter(services.menu));
  app.use('/api/orders', createOrderRouter(services.orders));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
