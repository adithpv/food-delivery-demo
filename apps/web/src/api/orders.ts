import type { CreateOrderInput } from '@food-delivery/shared';
import { apiRequest } from './client';
import type { Order } from '../types/api';

export const createOrder = (input: CreateOrderInput) =>
  apiRequest<Order>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(input),
  });

export const getOrder = (id: string) => apiRequest<Order>(`/api/orders/${id}`);
