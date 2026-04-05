import { useMutation } from '@tanstack/react-query';
import { authService } from './authService';
import { useAuthStore } from '@/stores/authStore';

export const useLogin = () => {
  const setUser = useAuthStore((state) => state.setUser);
  return useMutation({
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
  return useMutation({
    mutationFn: authService.register,
  });
};

export const useLogout = () => {
  const logoutStore = useAuthStore((state) => state.logout);
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      logoutStore();
    },
    onError: () => {
      logoutStore(); // always clear store locally
    },
  });
};
