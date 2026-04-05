import api from '@/lib/axios';
import {
  ApiResponse,
  AuthTokens,
  LoginPayload,
  RegisterPayload,
} from '@/types/api.types';

const BASE = '/api/auth';

export const authService = {
  login: (payload: LoginPayload) =>
    api.post<ApiResponse<AuthTokens>>(`${BASE}/login`, payload).then((r) => r.data),

  register: (payload: RegisterPayload) =>
    api.post<ApiResponse<null>>(`${BASE}/register`, payload).then((r) => r.data),

  logout: () =>
    api.post<ApiResponse<null>>(`${BASE}/logout`).then((r) => r.data),

  refreshToken: (refreshToken: string) =>
    api.post<ApiResponse<{ accessToken: string }>>(`${BASE}/refresh`, { refreshToken }).then((r) => r.data),

  verifyEmail: (email: string, otp: string) =>
    api.post<ApiResponse<null>>(`${BASE}/verify-email`, { email, otp }).then((r) => r.data),

  changePassword: (oldPassword: string, newPassword: string) =>
    api.put<ApiResponse<null>>(`${BASE}/change-password`, { oldPassword, newPassword }).then((r) => r.data),
};
