import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
  Star,
} from 'lucide-react';
import { toast } from 'sonner';
import { useOrderById, useCancelOrder, useConfirmDelivery } from '../hooks/useOrders';
import { Order } from '../services/orderService';
import { useCreateReview } from '@/features/product/hooks/useProducts';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useAddToCart } from '@/features/cart/hooks/useCart';

function formatPrice(price: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_STEPS: {
  key: Order['status'];
  label: string;
  icon: React.ReactNode;
}[] = [
  { key: 'PENDING',   label: 'Chờ xác nhận', icon: <Clock className="w-5 h-5" /> },
  { key: 'CONFIRMED', label: 'Đã xác nhận',   icon: <CheckCircle2 className="w-5 h-5" /> },
  { key: 'SHIPPING',  label: 'Đang giao',     icon: <Truck className="w-5 h-5" /> },
  { key: 'DELIVERED', label: 'Đã nhận hàng',  icon: <PackageCheck className="w-5 h-5" /> },
];

const STATUS_ORDER: Order['status'][] = ['PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED'];

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  PENDING:   { label: 'Chờ xác nhận', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  CONFIRMED: { label: 'Đã xác nhận',  className: 'bg-blue-100 text-blue-700 border-blue-200' },
  SHIPPING:  { label: 'Đang giao',    className: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  DELIVERED: { label: 'Đã giao',      className: 'bg-green-100 text-green-700 border-green-200' },
  CANCELLED: { label: 'Đã hủy',       className: 'bg-red-100 text-red-700 border-red-200' },
};

const FALLBACK_BADGE = { label: 'Không xác định', className: 'bg-gray-100 text-gray-600 border-gray-200' };

// ─── Review Section ───────────────────────────────────────────────────────────

function ReviewSection({ order }: { order: Order }) {
  type ReviewState = { rating: number; comment: string; submitted: boolean };
  const [reviews, setReviews] = useState<Record<string, ReviewState>>({});
  const { mutate: createReview, isPending } = useCreateReview();

  const items = order.items ?? [];
  if (!items.length) return null;

  const getReview = (productId: string): ReviewState =>
    reviews[productId] ?? { rating: 5, comment: '', submitted: false };

  const setField = (productId: string, field: keyof Omit<ReviewState, 'submitted'>, value: string | number) => {
    setReviews((prev) => {
      const current = prev[productId] ?? { rating: 5, comment: '', submitted: false };
      return { ...prev, [productId]: { ...current, [field]: value } };
    });
  };

  const handleSubmit = (productId: string, productName: string) => {
    const r = reviews[productId];
    if (!r?.rating) return;
    createReview(
      { productId, payload: { rating: r.rating, comment: r.comment } },
      {
        onSuccess: () => {
          setReviews((prev) => ({ ...prev, [productId]: { ...prev[productId], submitted: true } }));
          toast.success(`Đã đánh giá "${productName}"`);
        },
        onError: (error: any) => {
          const message =
            error?.response?.data?.message ||
            error?.response?.data?.reviewText ||
            error?.response?.data?.error ||
            'Gửi đánh giá thất bại, thử lại sau.';
          toast.error(message);
        },
      }
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h2 className="font-semibold text-gray-900 mb-4">Đánh giá sản phẩm</h2>
      <div className="space-y-5">
        {items.map((item) => {
          const r = getReview(item.productId);
          return (
            <div key={item.productId} className="flex gap-4 pb-5 border-b border-gray-100 last:border-0 last:pb-0">
              <div className="h-14 w-14 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                {item.productImage
                  ? <img src={item.productImage} alt={item.productName} className="h-full w-full object-cover" />
                  : <div className="h-full w-full flex items-center justify-center text-gray-300 text-xs">No img</div>
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate mb-2">{item.productName}</p>
                {r.submitted ? (
                  <p className="text-sm text-green-600 font-medium">✓ Đã đánh giá</p>
                ) : (
                  <>
                    <div className="flex gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setField(item.productId, 'rating', star)}>
                          <Star className={`w-5 h-5 transition-colors ${star <= r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={r.comment}
                      onChange={(e) => setField(item.productId, 'comment', e.target.value)}
                      placeholder="Nhận xét về sản phẩm..."
                      rows={2}
                      className="w-full text-sm rounded-lg border border-gray-200 px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-orange-200 mb-2"
                    />
                    <button
                      onClick={() => handleSubmit(item.productId, item.productName)}
                      disabled={isPending}
                      className="text-sm bg-orange-500 hover:bg-orange-600 text-white font-medium px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                    >
                      Gửi đánh giá
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const DetailSkeleton = () => (
  <div className="animate-pulse space-y-6">
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="h-5 bg-gray-200 rounded w-1/3 mb-4" />
      <div className="flex gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gray-200" />
            <div className="h-3 bg-gray-200 rounded w-16" />
          </div>
        ))}
      </div>
    </div>
    <div className="bg-white rounded-2xl shadow-sm p-6 space-y-3">
      <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
      <div className="h-3 bg-gray-200 rounded w-3/4" />
      <div className="h-3 bg-gray-200 rounded w-1/2" />
    </div>
  </div>
);

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading, isError } = useOrderById(id ?? '');
  const cancelOrderMutation = useCancelOrder();
  const confirmDeliveryMutation = useConfirmDelivery();
  const { isAuthenticated } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);
  const serverAddToCart = useAddToCart();

  const handleCancelOrder = () => {
    if (!id) return;
    cancelOrderMutation.mutate(id);
  };

  const handleConfirmDelivery = () => {
    if (!id) return;
    confirmDeliveryMutation.mutate(id);
  };

  const handleRebuy = () => {
    if (!order?.items?.length) return;
    order.items.forEach((item) => {
      if (isAuthenticated) {
        serverAddToCart.mutate({
          productId: item.productId,
          name: item.productName,
          image: item.productImage ?? null,
          price: item.price,
          quantity: item.quantity,
          sellerId: item.sellerId || null,
        });
      } else {
        addItem({
          productId: item.productId,
          name: item.productName,
          image: item.productImage ?? '',
          price: item.price,
          quantity: item.quantity,
          sellerId: item.sellerId || undefined,
        });
      }
    });
    toast.success('Đã thêm sản phẩm vào giỏ hàng!');
    navigate('/cart');
  };

  const isCancelled = order?.status === 'CANCELLED';
  const currentStepIndex = order
    ? isCancelled
      ? -1
      : STATUS_ORDER.indexOf(order.status)
    : -1;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="h-8 bg-gray-200 rounded w-40 mb-8 animate-pulse" />
          <DetailSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <XCircle className="w-16 h-16 text-red-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Không tìm thấy đơn hàng</h2>
          <button
            onClick={() => navigate('/orders')}
            className="mt-4 text-orange-500 font-medium hover:underline"
          >
            Quay lại danh sách đơn hàng
          </button>
        </div>
      </div>
    );
  }

  const badge = STATUS_BADGE[order.status] ?? FALLBACK_BADGE;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Back nav */}
        <button
          onClick={() => navigate('/orders')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-500 transition-colors mb-6"
          aria-label="Quay lại danh sách đơn hàng"
        >
          <ChevronLeft className="w-4 h-4" />
          Đơn hàng của tôi
        </button>

        {/* Title */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Chi tiết đơn hàng</h1>
            <p className="text-xs text-gray-400 font-mono mt-1">#{order.id}</p>
          </div>
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold border ${badge.className}`}>
            {badge.label}
          </span>
        </div>

        <div className="space-y-5">
          {/* Status Timeline */}
          {!isCancelled ? (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-semibold text-gray-900 mb-6">Trạng thái đơn hàng</h2>
              <div className="relative flex justify-between">
                {/* Progress line */}
                <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0" />
                <div
                  className="absolute top-5 left-0 h-0.5 bg-orange-400 z-0 transition-all duration-500"
                  style={{
                    width: currentStepIndex >= 0
                      ? `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%`
                      : '0%',
                  }}
                />

                {STATUS_STEPS.map((step, idx) => {
                  const done = idx <= currentStepIndex;
                  const active = idx === currentStepIndex;
                  return (
                    <div key={step.key} className="relative z-10 flex flex-col items-center gap-2 flex-1">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                          done
                            ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-200'
                            : 'bg-white border-gray-300 text-gray-400'
                        } ${active ? 'ring-4 ring-orange-100' : ''}`}
                      >
                        {step.icon}
                      </div>
                      <span className={`text-xs font-medium text-center leading-tight ${done ? 'text-orange-600' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-3">
              <XCircle className="w-6 h-6 text-red-500 shrink-0" />
              <div>
                <p className="font-semibold text-red-700">Đơn hàng đã bị hủy</p>
                <p className="text-sm text-red-500 mt-0.5">Đơn hàng này không thể khôi phục</p>
              </div>
            </div>
          )}

          {/* Order Info */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Thông tin đơn hàng</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Mã đơn hàng</span>
                <span className="font-mono text-gray-800 text-xs">{order.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Ngày đặt</span>
                <span className="text-gray-800">{formatDate(order.createdAt)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Trạng thái</span>
                <span className={`font-semibold ${badge.className.includes('green') ? 'text-green-700' : badge.className.includes('red') ? 'text-red-700' : 'text-orange-600'}`}>
                  {badge.label}
                </span>
              </div>
              {(order as any).paymentMethod && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Phương thức thanh toán</span>
                  <span className="text-gray-800 font-medium">
                    {(order as any).paymentMethod === 'COD' ? '💵 Thanh toán khi nhận hàng' : '💳 Thanh toán trực tuyến'}
                  </span>
                </div>
              )}
              {(order as any).paymentStatus && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Trạng thái thanh toán</span>
                  <span className={`font-semibold ${
                    (order as any).paymentStatus === 'PAID' ? 'text-green-600' :
                    (order as any).paymentStatus === 'FAILED' ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {(order as any).paymentStatus === 'PAID' ? '✅ Đã thanh toán' :
                     (order as any).paymentStatus === 'FAILED' ? '❌ Thanh toán thất bại' : '⏳ Chờ thanh toán'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Tracking Info */}
          {(order as any).trackingNumber && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl shadow-sm p-6 space-y-3">
              <h2 className="font-semibold text-blue-900 mb-2">Thông tin giao hàng</h2>
              <div className="flex justify-between text-sm">
                <span className="text-blue-700">Mã vận đơn</span>
                <span className="font-mono font-semibold text-blue-900">{(order as any).trackingNumber}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-blue-700">Đơn vị vận chuyển</span>
                <span className="font-medium text-blue-900">{(order as any).shippingProvider}</span>
              </div>
              {(order as any).estimatedDeliveryDate && (
                <div className="flex justify-between text-sm">
                  <span className="text-blue-700">Dự kiến giao</span>
                  <span className="text-blue-900">{(order as any).estimatedDeliveryDate}</span>
                </div>
              )}
              {(order as any).deliveredAt && (
                <div className="flex justify-between text-sm mt-2 pt-2 border-t border-blue-200">
                  <span className="text-blue-700 font-semibold">Giao thành công lúc</span>
                  <span className="font-semibold text-green-700">{formatDate((order as any).deliveredAt)}</span>
                </div>
              )}
            </div>
          )}

          {/* Price Summary */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Tóm tắt thanh toán</h2>
            <div className="space-y-2 text-sm mb-3">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính</span>
                <span>{formatPrice(order.totalPrice)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Phí vận chuyển</span>
                <span className="text-green-600 font-medium">Miễn phí</span>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-lg text-gray-900">
              <span>Tổng cộng</span>
              <span className="text-orange-500">{formatPrice(order.totalPrice)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/products')}
              className="flex-1 py-3 rounded-xl border-2 border-orange-500 text-orange-500 font-semibold hover:bg-orange-50 transition-colors"
              aria-label="Tiếp tục mua sắm"
            >
              Tiếp tục mua sắm
            </button>
            {order.status === 'PENDING' && (
              <button
                onClick={handleCancelOrder}
                disabled={cancelOrderMutation.isPending}
                className="flex-1 py-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-semibold transition-colors disabled:opacity-50"
                aria-label="Hủy đơn hàng"
              >
                {cancelOrderMutation.isPending ? 'Đang hủy...' : 'Hủy đơn hàng'}
              </button>
            )}
            {order.status === 'SHIPPING' && (
              <button
                onClick={handleConfirmDelivery}
                disabled={confirmDeliveryMutation.isPending}
                className="flex-1 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold transition-colors shadow-md shadow-orange-200 disabled:opacity-50"
                aria-label="Đã nhận được hàng"
              >
                {confirmDeliveryMutation.isPending ? 'Đang xử lý...' : 'Đã nhận được hàng'}
              </button>
            )}
            {order.status === 'DELIVERED' && (
              <button
                onClick={handleRebuy}
                className="flex-1 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold transition-colors shadow-md shadow-orange-200"
                aria-label="Mua lại đơn hàng này"
              >
                Mua lại
              </button>
            )}
          </div>

          {/* Review section — only for DELIVERED orders */}
          {order.status === 'DELIVERED' && <ReviewSection order={order} />}
        </div>
      </div>
    </div>
  );
}
