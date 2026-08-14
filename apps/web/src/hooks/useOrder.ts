import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { OrderStatus } from '@food-delivery/shared';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { getOrder } from '../api/orders';
import type { Order } from '../types/api';

export function useOrder(id: string, initialData?: Order) {
  const queryClient = useQueryClient();
  const [connection, setConnection] = useState<
    'connecting' | 'live' | 'fallback'
  >('connecting');
  const query = useQuery({
    queryKey: ['orders', id],
    queryFn: () => getOrder(id),
    initialData,
    refetchInterval: connection === 'live' ? false : 5_000,
  });

  useEffect(() => {
    const url =
      import.meta.env.VITE_SOCKET_URL ||
      import.meta.env.VITE_API_URL ||
      'http://localhost:4000';
    const socket = io(url, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => setConnection('live'));
    socket.on('disconnect', () => setConnection('fallback'));
    socket.on('connect_error', () => setConnection('fallback'));
    socket.on(
      'order.status.updated',
      (event: { orderId?: string; status?: OrderStatus }) => {
        if (event.orderId !== id || !event.status) return;
        queryClient.setQueryData<Order>(['orders', id], (current) =>
          current
            ? {
                ...current,
                status: event.status!,
                updatedAt: new Date().toISOString(),
              }
            : current,
        );
      },
    );
    return () => {
      socket.disconnect();
    };
  }, [id, queryClient]);

  return { ...query, connection };
}
