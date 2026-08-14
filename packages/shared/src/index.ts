import { z } from 'zod';

export const orderStatuses = [
  'RECEIVED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
] as const;

export const orderStatusSchema = z.enum(orderStatuses);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

const orderItemInputSchema = z.object({
  menuItemId: z.uuid('A valid menu item ID is required'),
  quantity: z
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(20, 'Quantity cannot exceed 20'),
});

export const createOrderSchema = z.object({
  items: z
    .array(orderItemInputSchema)
    .min(1, 'At least one item is required')
    .max(50, 'An order cannot contain more than 50 line items'),
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    address: z.string().trim().min(10).max(500),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[1-9]\d{7,14}$/, 'Enter a valid phone number'),
  }),
});

export const updateOrderSchema = z.object({ status: orderStatusSchema });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
