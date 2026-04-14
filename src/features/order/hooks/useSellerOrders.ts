import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '@/features/order/services/orderService';
import type { Order } from '@/features/order/services/orderService';

export const useSellerOrders = (params?: { page?: number; size?: number; status?: string }) =>
  useQuery({
    queryKey: ['seller-orders', params],
    queryFn: () => orderService.getSellerOrders(params),
    staleTime: 30_000,
  });

export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Order['status'] }) =>
      orderService.updateOrderStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seller-orders'] });
    },
  });
};
