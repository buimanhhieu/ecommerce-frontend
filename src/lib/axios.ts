// ĐÂY LÀ FILE CHUẨN. Mọi API call PHẢI đi qua instance này.
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL,
  timeout: 10000, // 10 giây timeout
  headers: { 'Content-Type': 'application/json' },
});

// Request Interceptor: Tự động đính kèm Access Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response Interceptor: Xử lý hết hạn token tự động (Silent Refresh)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Tài khoản bị khóa → logout ngay, không retry
    if (error.response?.data?.code === 'ACCOUNT_BANNED') {
      localStorage.clear();
      window.location.href = '/login?banned=1';
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const baseUrl = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL;
        const res = await axios.post(`${baseUrl}/api/auth/refresh`, { refreshToken });
        const newToken = res.data.accessToken;
        localStorage.setItem('access_token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError: any) {
        // Refresh trả ACCOUNT_BANNED → logout ngay
        if (refreshError?.response?.data?.message === 'ACCOUNT_BANNED' ||
            refreshError?.response?.data?.code === 'ACCOUNT_BANNED') {
          localStorage.clear();
          window.location.href = '/login?banned=1';
          return Promise.reject(refreshError);
        }
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
export default api;
