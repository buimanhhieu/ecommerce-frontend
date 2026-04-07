import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { orderService, CreateOrderPayload } from '../services/orderService';

const ORDERS_KEY = ['orders'];

export function useOrders() {
  return useQuery({
    queryKey: ORDERS_KEY,
    queryFn: () => orderService.getOrders(),
  });
}

export function useOrderById(id: string) {
  return useQuery({
    queryKey: [...ORDERS_KEY, id],
    queryFn: () => orderService.getOrderById(id),
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => orderService.createOrder(payload),
    onSuccess: () => {
      toast.success('Đặt hàng thành công!');
      qc.invalidateQueries({ queryKey: ORDERS_KEY });
    },
    onError: () => {
      toast.error('Không thể tạo đơn hàng. Vui lòng thử lại.');
    },
  });
}
