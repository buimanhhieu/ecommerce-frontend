import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShoppingCart } from 'lucide-react';
import { useCart, useUpdateCartItem, useRemoveCartItem } from '../hooks/useCart';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import EmptyState from '@/components/common/EmptyState';

function formatPrice(price: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
}

const CartItemSkeleton = () => (
  <div className="flex gap-4 p-4 animate-pulse">
    <div className="w-24 h-24 rounded-xl bg-gray-200 shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="h-3 bg-gray-200 rounded w-1/4" />
      <div className="h-8 bg-gray-200 rounded w-32 mt-4" />
    </div>
    <div className="h-4 bg-gray-200 rounded w-20" />
  </div>
);

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { data: serverCart, isLoading } = useCart();
  const { items: localItems, totalPrice: localTotalPrice, totalItems: localTotalItems } = useCartStore();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  // Use server cart if authenticated, fallback to local store
  const cartItems = isAuthenticated && serverCart?.data?.items ? serverCart.data.items : localItems;
  const total = isAuthenticated && serverCart?.data ? serverCart.data.totalPrice : localTotalPrice();
  const itemCount = isAuthenticated && serverCart?.data ? serverCart.data.totalQuantity : localTotalItems();

  const handleQuantityChange = useCallback(
    (itemId: string, newQty: number) => {
      if (newQty < 1) return;
      updateItem.mutate({ itemId, quantity: newQty });
    },
    [updateItem]
  );

  const handleRemove = useCallback(
    (itemId: string) => {
      removeItem.mutate(itemId);
    },
    [removeItem]
  );

  const isEmpty = cartItems.length === 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <ShoppingCart className="w-7 h-7 text-orange-500" />
          <h1 className="text-2xl font-bold text-gray-900">Giỏ hàng</h1>
          {itemCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold">
              {itemCount}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-sm divide-y divide-gray-100">
            {[...Array(3)].map((_, i) => <CartItemSkeleton key={i} />)}
          </div>
        ) : isEmpty ? (
          <div className="bg-white rounded-2xl shadow-sm py-20">
            <EmptyState
              icon={<ShoppingBag className="w-16 h-16 text-gray-300" />}
              title="Giỏ hàng trống"
              description="Hãy khám phá và thêm sản phẩm vào giỏ hàng của bạn"
              actionLabel="Tiếp tục mua sắm"
              onAction={() => navigate('/products')}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Item List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                  <span className="font-medium text-gray-700">{itemCount} sản phẩm</span>
                </div>

                <ul className="divide-y divide-gray-50">
                  {(isAuthenticated && serverCart?.data?.items
                    ? serverCart.data.items
                    : localItems
                  ).map((item) => {
                    // Normalize item fields between server & local format
                    const id = 'id' in item ? (item as { id: string }).id : item.productId;
                    const name = item.name;
                    const price = item.price;
                    const quantity = item.quantity;
                    const image = 'image' in item ? (item as { image: string }).image : undefined;

                    return (
                      <li key={id} className="flex gap-4 p-5 group hover:bg-orange-50/30 transition-colors">
                        {/* Product Image */}
                        <Link to={`/products/${item.productId ?? id}`} className="shrink-0">
                          <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                            {image ? (
                              <img
                                src={image}
                                alt={name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                loading="lazy"
                                width={96}
                                height={96}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingBag className="w-8 h-8 text-gray-300" />
                              </div>
                            )}
                          </div>
                        </Link>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/products/${item.productId ?? id}`}
                            className="font-semibold text-gray-900 hover:text-orange-500 transition-colors line-clamp-2 block mb-1"
                          >
                            {name}
                          </Link>
                          <p className="text-sm font-medium text-orange-500">{formatPrice(price)}</p>

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-3 mt-3">
                            {isAuthenticated ? (
                              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                                <button
                                  onClick={() => handleQuantityChange(id, quantity - 1)}
                                  disabled={quantity <= 1 || updateItem.isPending}
                                  aria-label="Giảm số lượng"
                                  className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 transition-colors"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                                <button
                                  onClick={() => handleQuantityChange(id, quantity + 1)}
                                  disabled={updateItem.isPending}
                                  aria-label="Tăng số lượng"
                                  className="w-9 h-9 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-500">Số lượng: {quantity}</span>
                            )}

                            <button
                              onClick={() => handleRemove(id)}
                              disabled={removeItem.isPending}
                              aria-label="Xóa sản phẩm"
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Subtotal */}
                        <div className="shrink-0 text-right">
                          <p className="font-bold text-gray-900">{formatPrice(price * quantity)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <Link
                to="/products"
                className="inline-flex items-center gap-2 mt-4 text-sm text-orange-500 hover:text-orange-600 font-medium transition-colors"
              >
                ← Tiếp tục mua sắm
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
                <h2 className="text-lg font-bold text-gray-900 mb-5">Tóm tắt đơn hàng</h2>

                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Tạm tính ({itemCount} sản phẩm)</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Phí vận chuyển</span>
                    <span className="text-green-600 font-medium">Miễn phí</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between font-bold text-lg text-gray-900">
                    <span>Tổng cộng</span>
                    <span className="text-orange-500">{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/checkout')}
                  className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-md shadow-orange-200 hover:shadow-orange-300"
                  aria-label="Tiến hành đặt hàng"
                >
                  Đặt hàng
                  <ArrowRight className="w-4 h-4" />
                </button>

                {!isAuthenticated && (
                  <p className="text-xs text-center text-gray-400 mt-3">
                    <Link to="/login" className="text-orange-500 font-medium hover:underline">Đăng nhập</Link> để đồng bộ giỏ hàng
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
