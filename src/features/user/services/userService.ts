import api from '@/lib/axios';

// Khớp với UserResponse của user-service backend
export interface UserProfile {
  id: string;
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
  // email & role không có trong user-service — lấy từ authStore (auth-service)
  email?: string;
  role?: 'USER' | 'SELLER' | 'ADMIN';
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface Address {
  id: string;
  receiverName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  default: boolean;
  ghnProvinceId?: number;
  ghnDistrictId?: number;
  ghnWardCode?: string;
}

export interface AddressPayload {
  receiverName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  default?: boolean;
  ghnProvinceId?: number;
  ghnDistrictId?: number;
  ghnWardCode?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface WarehousePayload {
  warehouseProvince: string;
  warehouseDistrict: string;
  warehouseWard: string;
  warehouseStreet: string;
  warehousePhone: string;
  warehouseGhnProvinceId?: number;
  warehouseGhnDistrictId?: number;
  warehouseGhnWardCode?: string;
}

export interface Warehouse {
  sellerId: string;
  warehouseProvince: string | null;
  warehouseDistrict: string | null;
  warehouseWard: string | null;
  warehouseStreet: string | null;
  warehousePhone: string | null;
  warehouseGhnProvinceId: number | null;
  warehouseGhnDistrictId: number | null;
  warehouseGhnWardCode: string | null;
  configured: boolean;
}

export const userService = {
  getProfile: () => api.get<UserProfile>('/api/users/me').then((r) => r.data),

  getProfileById: (id: string) =>
    api.get<UserProfile>(`/api/users/${id}`).then((r) => r.data),

  updateProfile: (payload: UpdateProfilePayload) =>
    api.put<UserProfile>('/api/users/me', payload).then((r) => r.data),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api
      .post<string>('/api/users/avatar', form, {
        headers: { 'Content-Type': undefined }, // xoá default application/json, để Axios tự set multipart/form-data; boundary=...
      })
      .then((r) => {
        const url = typeof r.data === 'string' ? r.data : (r.data as any)?.url ?? (r.data as any)?.data?.url ?? '';
        return url as string;
      });
  },

  getAddresses: () => api.get<Address[]>('/api/users/address').then((r) => r.data),

  addAddress: (payload: AddressPayload) =>
    api.post<Address>('/api/users/address', payload).then((r) => r.data),

  updateAddress: (id: string, payload: Partial<AddressPayload>) =>
    api.put<Address>(`/api/users/address/${id}`, payload).then((r) => r.data),

  deleteAddress: (id: string) =>
    api.delete<Address>(`/api/users/address/${id}`).then((r) => r.data),

  changePassword: (payload: ChangePasswordPayload) =>
    api.put('/api/auth/password', payload).then((r) => r.data),

  getMyWarehouse: () =>
    api.get<Warehouse>('/api/users/me/warehouse').then((r) => r.data),

  updateMyWarehouse: (payload: WarehousePayload) =>
    api.put<Warehouse>('/api/users/me/warehouse', payload).then((r) => r.data),
};
