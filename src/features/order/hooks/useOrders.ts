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

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orderService.cancelOrder(id),
    onSuccess: (_, id) => {
      toast.success('Hủy đơn hàng thành công!');
      qc.invalidateQueries({ queryKey: ORDERS_KEY });
      qc.invalidateQueries({ queryKey: [...ORDERS_KEY, id] });
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.error || error?.response?.data?.message || error.message || 'Không thể hủy đơn hàng.';
      toast.error(`Lỗi: ${msg}`);
    },
  });
}

export function useConfirmDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orderService.confirmDelivery(id),
    onSuccess: (_, id) => {
      toast.success('Xác nhận đã nhận hàng thành công!');
      qc.invalidateQueries({ queryKey: ORDERS_KEY });
      qc.invalidateQueries({ queryKey: [...ORDERS_KEY, id] });
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.error || error?.response?.data?.message || error.message || 'Lỗi xác nhận.';
      toast.error(`Lỗi: ${msg}`);
    },
  });
}
