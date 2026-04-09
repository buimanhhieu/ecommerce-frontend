import api from '@/lib/axios';
import type { CreateOrderPayload, ShippingAddress, OrderItem } from '@/types/api.types';

export interface Order {
  id: string;
  userId: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  updatedAt?: string;
  items?: OrderItem[];
  shippingAddress?: ShippingAddress;
}

export type { CreateOrderPayload };

export const orderService = {
  createOrder: (payload: CreateOrderPayload) =>
    api.post<Order>('/api/orders', payload).then((r) => r.data),

  getMyOrders: () =>
    api.get<Order[]>('/api/orders/my').then((r) => r.data),

  getOrderById: (id: string) =>
    api.get<Order>(`/api/orders/${id}`).then((r) => r.data),

  deleteOrder: (id: string) =>
    api.delete<Order>(`/api/orders/${id}`).then((r) => r.data),
};
