import api from '@/lib/axios';

export interface Order {
  id: string;
  userId: string;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
}

export interface CreateOrderPayload {
  userId: string;
  totalPrice: number;
}

export const orderService = {
  createOrder: (payload: CreateOrderPayload) =>
    api.post<Order>('/api/orders', payload).then((r) => r.data),

  getOrders: () =>
    api.get<Order[]>('/api/orders').then((r) => r.data),

  getOrderById: (id: string) =>
    api.get<Order>(`/api/orders/${id}`).then((r) => r.data),

  deleteOrder: (id: string) =>
    api.delete<Order>(`/api/orders/${id}`).then((r) => r.data),
};
