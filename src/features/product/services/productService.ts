import axiosInstance from '@/lib/axios';
import { Product, ProductListResponse, CreateProductPayload, UpdateProductPayload } from '@/types/api.types';

export const productService = {
  getProducts: async (page: number = 0, size: number = 20) => {
    const response = await axiosInstance.get<ProductListResponse>(`/api/products?page=${page}&size=${size}`);
    return response.data;
  },
  getProduct: async (id: string) => {
    const response = await axiosInstance.get<Product>(`/api/products/${id}`);
    return response.data;
  },
  createProduct: async (payload: CreateProductPayload) => {
    const response = await axiosInstance.post<Product>(`/api/products`, payload);
    return response.data;
  },
  updateProduct: async (id: string, payload: UpdateProductPayload) => {
    const response = await axiosInstance.put<Product>(`/api/products/${id}`, payload);
    return response.data;
  },
  deleteProduct: async (id: string) => {
    await axiosInstance.delete(`/api/products/${id}`);
  },
};
