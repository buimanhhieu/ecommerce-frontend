import api from '@/lib/axios';
import type { SellerApplicationResponse } from '@/features/user/services/sellerApplicationService';

export interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalAdmins: number;
  newUsersToday: number;
  pendingApplications: number;
  totalOrders: number;
  totalRevenue: number;
  revenueToday: number;
  revenueMonth: number;
  pendingOrders: number;
  confirmedOrders: number;
  shippingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalProducts: number;
  activeProducts: number;
  disabledProducts: number;
  newProductsToday: number;
}

export interface AdminUserResponse {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role: string;
  status: string;
  statusReason?: string;
  createdAt?: string;
}

export interface AdminReviewRequest {
  reason?: string;
  adminNotes?: string;
}

export const adminService = {
  getStats: async (): Promise<AdminStats> => {
    const [userStats, orderStats, productStats] = await Promise.all([
      api.get<any>('/api/users/admin/users/stats').then((r) => r.data),
      api.get<any>('/api/orders/admin/stats').then((r) => r.data),
      api.get<any>('/api/products/admin/stats').then((r) => r.data),
    ]);
    return {
      totalUsers: userStats.totalUsers,
      totalSellers: userStats.totalSellers,
      totalAdmins: userStats.totalAdmins,
      newUsersToday: userStats.newUsersToday,
      pendingApplications: userStats.pendingApplications,
      totalOrders: orderStats.totalOrders,
      totalRevenue: Number(orderStats.totalRevenue),
      revenueToday: Number(orderStats.revenueToday),
      revenueMonth: Number(orderStats.revenueMonth),
      pendingOrders: orderStats.pendingOrders,
      confirmedOrders: orderStats.confirmedOrders,
      shippingOrders: orderStats.shippingOrders,
      deliveredOrders: orderStats.deliveredOrders,
      cancelledOrders: orderStats.cancelledOrders,
      totalProducts: productStats.totalProducts,
      activeProducts: productStats.activeProducts,
      disabledProducts: productStats.disabledProducts,
      newProductsToday: productStats.newProductsToday,
    };
  },

  getSellerApplications: (status: string, page = 0, size = 20) =>
    api
      .get<{ content: SellerApplicationResponse[]; totalElements: number }>('/api/users/admin/seller-applications', {
        params: { status, page, size },
      })
      .then((r) => r.data),

  approveApplication: (id: string, data: AdminReviewRequest) =>
    api.post(`/api/users/admin/seller-applications/${id}/approve`, data).then((r) => r.data),

  rejectApplication: (id: string, data: AdminReviewRequest) =>
    api.post(`/api/users/admin/seller-applications/${id}/reject`, data).then((r) => r.data),

  getUsers: (params: { page?: number; size?: number; filterRole?: string; filterStatus?: string; search?: string }) =>
    api
      .get<{ content: AdminUserResponse[]; totalElements: number }>('/api/users/admin/users', { params })
      .then((r) => r.data),

  updateUserRole: (userId: string, role: string) =>
    api.patch(`/api/users/admin/users/${userId}/role`, null, { params: { role } }).then((r) => r.data),

  updateUserStatus: (userId: string, status: string, reason?: string) =>
    api.patch(`/api/users/admin/users/${userId}/status`, { status, reason }).then((r) => r.data),
};
