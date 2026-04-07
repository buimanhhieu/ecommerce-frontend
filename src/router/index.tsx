import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import MainLayout from '@/components/layout/MainLayout';
import PageSkeleton from '@/components/common/PageSkeleton';

// Lazy loading all pages
const HomePage = lazy(() => import('@/pages/HomePage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const VerifyEmailPage = lazy(() => import('@/features/auth/pages/VerifyEmailPage'));

const ProductListPage = lazy(() => import('@/features/product/pages/ProductListPage'));
const ProductDetailPage = lazy(() => import('@/features/product/pages/ProductDetailPage'));
const SellerProductsPage = lazy(() => import('@/features/product/pages/SellerProductsPage'));

const CartPage = lazy(() => import('@/features/cart/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/features/order/pages/CheckoutPage'));
const OrderListPage = lazy(() => import('@/features/order/pages/OrderListPage'));
const OrderDetailPage = lazy(() => import('@/features/order/pages/OrderDetailPage'));
const SellerOrdersPage = lazy(() => import('@/features/order/pages/SellerOrdersPage'));

const ProfilePage = lazy(() => import('@/features/user/pages/ProfilePage'));
const ChatPage = lazy(() => import('@/features/chat/pages/ChatPage'));
const NotFoundPage = lazy(() => import('@/components/common/NotFoundPage'));


export default function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<MainLayout />}>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />

        {/* Protected Routes (USER + SELLER) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrderListPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/chat" element={<ChatPage />} />
        </Route>

        {/* Protected Routes (SELLER) */}
        <Route element={<ProtectedRoute allowedRoles={['SELLER', 'ADMIN']} />}>
          <Route path="/seller/products" element={<SellerProductsPage />} />
          <Route path="/seller/orders" element={<SellerOrdersPage />} />
        </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
