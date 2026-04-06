import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { useAuthStore } from '@/stores/authStore';
import { AuthTokens, LoginPayload, RegisterPayload } from '@/types/api.types';

export const useLogin = () => {
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation<AuthTokens, Error, LoginPayload>({
    mutationFn: authService.login,
    onSuccess: (res) => {
      if (res) {
        localStorage.setItem('access_token', res.accessToken);
        localStorage.setItem('refresh_token', res.refreshToken);
        setUser(res.user);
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
  return useMutation<string, Error, void>({
    mutationFn: authService.logout,
    onSuccess: () => {
      logoutStore();
    },
    onError: () => {
      logoutStore(); // always clear store locally
    },
  });
};
