import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/features/order/services/orderService';

export const useSellerOrders = (params?: { page?: number; size?: number; status?: string }) =>
  useQuery({
    queryKey: ['seller-orders', params],
    queryFn: () => orderService.getSellerOrders(params),
    staleTime: 30_000,
  });
