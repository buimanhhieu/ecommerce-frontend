// ĐÂY LÀ FILE CHUẨN. Mọi API call PHẢI đi qua instance này.
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000, // 10 giây timeout
  headers: { 'Content-Type': 'application/json' },
});

// Request Interceptor: Tự động đính kèm Access Token và X-User-Id
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;

  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage) {
      const parsed = JSON.parse(authStorage);
      const userId = parsed?.state?.user?.id;
      if (userId) {
        config.headers['X-User-Id'] = userId;
      }
    }
  } catch (error) {
    console.error('Error parsing auth storage for X-User-Id', error);
  }

  return config;
});

// Response Interceptor: Xử lý hết hạn token tự động (Silent Refresh)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh`, { refreshToken });
        const newToken = res.data.accessToken;
        localStorage.setItem('access_token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        // Refresh thất bại → Logout
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
export default api;
