import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  userService,
  UpdateProfilePayload,
  AddressPayload,
  ChangePasswordPayload,
} from '../services/userService';
import { useAuthStore } from '@/stores/authStore';

const PROFILE_KEY = ['user', 'profile'];
const ADDRESSES_KEY = ['user', 'addresses'];

export function useProfile() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: () => userService.getProfile(),
    enabled: isAuthenticated,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => userService.updateProfile(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PROFILE_KEY });
      toast.success('Cập nhật thông tin thành công!');
    },
    onError: () => toast.error('Không thể cập nhật thông tin.'),
  });
}

export function useUploadAvatar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => userService.uploadAvatar(file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PROFILE_KEY });
      toast.success('Cập nhật ảnh đại diện thành công!');
    },
    onError: () => toast.error('Không thể tải ảnh lên.'),
  });
}

export function useAddresses() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ADDRESSES_KEY,
    queryFn: () => userService.getAddresses(),
    enabled: isAuthenticated,
  });
}

export function useAddAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddressPayload) => userService.addAddress(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADDRESSES_KEY });
      toast.success('Đã thêm địa chỉ mới!');
    },
    onError: () => toast.error('Không thể thêm địa chỉ.'),
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<AddressPayload> }) =>
      userService.updateAddress(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADDRESSES_KEY });
      toast.success('Đã cập nhật địa chỉ!');
    },
    onError: () => toast.error('Không thể cập nhật địa chỉ.'),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userService.deleteAddress(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ADDRESSES_KEY });
      toast.success('Đã xóa địa chỉ!');
    },
    onError: () => toast.error('Không thể xóa địa chỉ.'),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => userService.changePassword(payload),
    onSuccess: () => toast.success('Đổi mật khẩu thành công!'),
    onError: () => toast.error('Mật khẩu cũ không đúng hoặc có lỗi xảy ra.'),
  });
}
