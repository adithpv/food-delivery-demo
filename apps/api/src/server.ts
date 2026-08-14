import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { createApplication } from './app.js';
import { loadEnvironment } from './config/env.js';
import { prisma } from './lib/prisma.js';
import { PrismaMenuRepository } from './modules/menu/menu.repository.js';
import { MenuService } from './modules/menu/menu.service.js';
import { PrismaOrderRepository } from './modules/orders/order.repository.js';
import { OrderService } from './modules/orders/order.service.js';
import { OrderStatusSimulator } from './modules/orders/status-simulator.js';

const environment = loadEnvironment();
const menuService = new MenuService(new PrismaMenuRepository(prisma));
const simulator: { current?: OrderStatusSimulator } = {};

const httpServer = createServer();
const io = new Server(httpServer, { cors: { origin: environment.CLIENT_URL } });
const orderService = new OrderService(
  new PrismaOrderRepository(prisma),
  (order) => {
    io.emit('order.status.updated', {
      orderId: order.id,
      status: order.status,
    });
  },
  (order) => simulator.current?.start(order.id),
);
simulator.current = new OrderStatusSimulator(orderService);

const app = createApplication(environment, {
  menu: menuService,
  orders: orderService,
});
httpServer.on('request', app);

httpServer.listen(environment.PORT, () => {
  console.info(
    JSON.stringify({
      level: 'info',
      message: 'API server started',
      port: environment.PORT,
      environment: environment.NODE_ENV,
    }),
  );
});

async function shutdown(signal: string): Promise<void> {
  console.info(
    JSON.stringify({ level: 'info', message: 'Shutting down', signal }),
  );
  io.close();
  httpServer.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
