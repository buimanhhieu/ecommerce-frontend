import api from '@/lib/axios';
import type {
  Product,
  ProductsResponse,
  CreateProductPayload,
  UpdateProductPayload,
  ProductReview,
  CreateReviewPayload,
} from '@/types/api.types';

const BASE = '/api/products';

export const productService = {
  getAll: (params?: { page?: number; size?: number; keyword?: string; categoryId?: string; sort?: string; sellerId?: string; minPrice?: number; maxPrice?: number }) =>
    api.get<ProductsResponse>(BASE, { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get(`${BASE}/${id}`).then((r) => {
      // Handle both direct object and wrapped { data: {...} }
      const raw = r.data;
      if (raw?.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) {
        return raw.data as Product;
      }
      return raw as Product;
    }),

  create: (payload: CreateProductPayload) =>
    api.post<Product>(BASE, payload).then((r) => r.data),

  update: (id: string, payload: UpdateProductPayload) =>
    api.put<Product>(`${BASE}/${id}`, payload).then((r) => r.data),

  delete: (id: string) =>
    api.delete<Product>(`${BASE}/${id}`).then((r) => r.data),

  uploadImages: (id: string, files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return api
      .post<string[]>(`${BASE}/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  getReviews: (productId: string) =>
    api.get<ProductReview[]>(`${BASE}/${productId}/reviews`).then((r) => r.data),

  createReview: (productId: string, payload: CreateReviewPayload) =>
    api.post<ProductReview>(`${BASE}/${productId}/reviews`, payload).then((r) => r.data),
};
