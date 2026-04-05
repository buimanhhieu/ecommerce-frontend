import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { useAuthStore } from '@/stores/authStore';
import { ApiResponse, AuthTokens, LoginPayload, RegisterPayload } from '@/types/api.types';

export const useLogin = () => {
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation<ApiResponse<AuthTokens>, Error, LoginPayload>({
    mutationFn: authService.login,
    onSuccess: (res) => {
      if (res.success && res.data) {
        localStorage.setItem('access_token', res.data.accessToken);
        localStorage.setItem('refresh_token', res.data.refreshToken);
        setUser(res.data.user);
      }
    },
  });
};

export const useRegister = () => {
  return useMutation<ApiResponse<null>, Error, RegisterPayload>({
    mutationFn: authService.register,
  });
};

export const useLogout = () => {
  const logoutStore = useAuthStore((state) => state.logout);
  return useMutation<ApiResponse<null>, Error, void>({
    mutationFn: authService.logout,
    onSuccess: () => {
      logoutStore();
    },
    onError: () => {
      logoutStore(); // always clear store locally
    },
  });
};
