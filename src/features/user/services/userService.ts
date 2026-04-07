import api from '@/lib/axios';

export interface UserProfile {
  id: string;
  email: string;
  role: 'USER' | 'SELLER' | 'ADMIN';
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
}

export interface Address {
  id: string;
  street: string;
  city: string;
  state?: string;
  country: string;
  zipCode?: string;
}

export interface AddressPayload {
  street: string;
  city: string;
  state?: string;
  country: string;
  zipCode?: string;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export const userService = {
  getProfile: () => api.get<UserProfile>('/api/users/me').then((r) => r.data),

  updateProfile: (payload: UpdateProfilePayload) =>
    api.put<UserProfile>('/api/users/me', payload).then((r) => r.data),

  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api
      .post<{ message: string; data: { avatarUrl?: string } }>('/api/users/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  getAddresses: () => api.get<Address[]>('/api/users/address').then((r) => r.data),

  addAddress: (payload: AddressPayload) =>
    api.post<Address>('/api/users/address', payload).then((r) => r.data),

  updateAddress: (id: string, payload: Partial<AddressPayload>) =>
    api.put<Address>(`/api/users/address/${id}`, payload).then((r) => r.data),

  deleteAddress: (id: string) =>
    api.delete<Address>(`/api/users/address/${id}`).then((r) => r.data),

  changePassword: (payload: ChangePasswordPayload) =>
    api.put('/api/users/password', payload).then((r) => r.data),
};
