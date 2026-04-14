import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/features/order/services/orderService';

const STALE = 60_000;

export const useSellerStats = () =>
  useQuery({
    queryKey: ['seller-stats'],
    queryFn: () => orderService.getSellerStats(),
    staleTime: STALE,
  });

export const useSellerRevenue = (range: 'day' | 'month') =>
  useQuery({
    queryKey: ['seller-revenue', range],
    queryFn: () => orderService.getSellerRevenueChart(range),
    staleTime: STALE,
  });

export const useTopProducts = (limit = 5) =>
  useQuery({
    queryKey: ['seller-top-products', limit],
    queryFn: () => orderService.getTopProducts(limit),
    staleTime: STALE,
  });
