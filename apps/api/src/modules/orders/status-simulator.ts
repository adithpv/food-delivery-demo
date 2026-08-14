import type { OrderStatus } from '@food-delivery/shared';
import type { OrderService } from './order.service.js';

const progression: OrderStatus[] = [
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export class OrderStatusSimulator {
  constructor(
    private readonly service: OrderService,
    private readonly delayMs = 10_000,
  ) {}

  start(orderId: string): void {
    progression.forEach((status, index) => {
      const timer = setTimeout(
        () => {
          void this.service
            .updateStatus(orderId, status)
            .catch((error: unknown) => {
              console.warn(
                JSON.stringify({
                  level: 'warn',
                  message: 'Simulated order status update skipped',
                  orderId,
                  status,
                  error:
                    error instanceof Error ? error.message : 'Unknown error',
                }),
              );
            });
        },
        this.delayMs * (index + 1),
      );
      timer.unref();
    });
  }
}
