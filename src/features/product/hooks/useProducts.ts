import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/features/product/services/productService';
import { Product, ProductListResponse, CreateProductPayload, UpdateProductPayload } from '@/types/api.types';

// Stale time 2 minutes (120000 ms)
const STALE_TIME = 120000;

export const useProducts = (page: number = 1, limit: number = 12) => {
  return useQuery<ProductListResponse>(
    ['products', page, limit],
    () => productService.getProducts(page, limit),
    { staleTime: STALE_TIME }
  );
};

export const useProduct = (id: string) => {
  return useQuery<Product>(['product', id], () => productService.getProduct(id), { staleTime: STALE_TIME });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation((payload: CreateProductPayload) => productService.createProduct(payload), {
    onSuccess: () => queryClient.invalidateQueries(['products']),
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation((params: { id: string; payload: UpdateProductPayload }) => productService.updateProduct(params.id, params.payload), {
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries(['product', variables.id]);
      queryClient.invalidateQueries(['products']);
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation((id: string) => productService.deleteProduct(id), {
    onSuccess: () => queryClient.invalidateQueries(['products']),
  });
};
