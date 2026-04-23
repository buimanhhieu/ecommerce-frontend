import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { useAuthStore } from '@/stores/authStore';
import { AuthTokens, LoginPayload, RegisterPayload } from '@/types/api.types';
import { disconnectSocket } from '@/lib/socket';
import { disconnectStomp } from '@/lib/stompClient';

export const useLogin = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const qc = useQueryClient();
  return useMutation<AuthTokens, Error, LoginPayload>({
    mutationFn: authService.login,
    onSuccess: (res) => {
      if (res) {
        localStorage.setItem('access_token', res.accessToken);
        localStorage.setItem('refresh_token', res.refreshToken);
        setUser(res.user);
        qc.removeQueries({ queryKey: ['cart'] });
      }
    },
  });
};

export const useRegister = () => {
  return useMutation<{email: string; message: string}, Error, RegisterPayload>({
    mutationFn: authService.register,
  });
};

export const useLogout = () => {
  const logoutStore = useAuthStore((state) => state.logout);
  const qc = useQueryClient();

  const clearAllCache = () => {
    disconnectSocket();
    disconnectStomp();
    logoutStore(); // xóa auth-storage trong localStorage (bao gồm avatarUrl)
    qc.removeQueries({ queryKey: ['cart'] });
    qc.removeQueries({ queryKey: ['user'] }); // xóa cache profile
    qc.clear(); // xóa toàn bộ React Query cache
  };

  return useMutation<string, Error, void>({
    mutationFn: authService.logout,
    onSuccess: clearAllCache,
    onError: clearAllCache,
  });
};
