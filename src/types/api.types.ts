export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface User {
  id: string;
  email: string;
  role: 'USER' | 'SELLER' | 'ADMIN';
  fullName?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  role: string;
}

// Product related types
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  rating: number; // average rating (e.g., 4.5)
  reviewCount: number; // number of reviews
  sellerId: string;
}

export interface ProductListResponse {
  content: Product[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface CreateProductPayload {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
}

export interface UpdateProductPayload {
  name?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
}
