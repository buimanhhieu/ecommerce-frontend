import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { MapPin, ShoppingBag, CreditCard, Truck, CheckCircle2, ChevronRight, User, Phone, AlertCircle, Ticket, X } from 'lucide-react';
import { useMySavedVouchers } from '@/features/shop/hooks/useShop';
import type { Voucher } from '@/features/shop/types';
import { useCartStore, CartItem as LocalCartItem } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { useCart, useClearCart } from '@/features/cart/hooks/useCart';
import { CartItemResponse } from '@/features/cart/services/cartService';
import { useCreateOrder } from '@/features/order/hooks/useOrders';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import StripePaymentForm, { StripePaymentFormRef } from '@/features/order/components/StripePaymentForm';
import { cartService } from '@/features/cart/services/cartService';
import { useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

function formatPrice(price: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
}

type PaymentMethod = 'COD' | 'ONLINE';

interface AddressForm {
  fullName: string;
  phoneNumber: string;
  street: string;
  ward: string;
  district: string;
  province: string;
  postalCode: string;
  note: string;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuthStore();
  const { items: localItems, totalPrice: localTotalPrice, clearCart: clearLocalCart } = useCartStore();
  const { data: serverCart } = useCart();
  const createOrder = useCreateOrder();
  const qc = useQueryClient();

  const clearCheckedOutItems = async () => {
    if (isAuthenticated) {
      await Promise.all(cartItems.map(item => {
        if ('id' in item) {
          return cartService.removeItem((item as CartItemResponse).id).catch(console.error);
        }
        return Promise.resolve();
      }));
      qc.invalidateQueries({ queryKey: ['cart'] });
    } else {
      cartItems.forEach(item => {
        if ('productId' in item && !('id' in item)) {
          useCartStore.getState().removeItem((item as LocalCartItem).productId);
        }
      });
    }
  };

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const stripeFormRef = useRef<StripePaymentFormRef>(null);
  const [voucherPickerOpen, setVoucherPickerOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  const { data: savedVouchers = [] } = useMySavedVouchers(isAuthenticated);

  const [address, setAddress] = useState<AddressForm>({
    fullName: user?.fullName || '',
    phoneNumber: user?.phone || '',
    street: '',
    ward: '',
    district: '',
    province: '',
    postalCode: '',
    note: '',
  });

  const stateItems: (CartItemResponse | LocalCartItem)[] | undefined = location.state?.selectedItems;
  const cartItems: (CartItemResponse | LocalCartItem)[] = stateItems?.length
    ? stateItems
    : (isAuthenticated && serverCart?.data?.items?.length ? serverCart.data.items : localItems);
  const total = stateItems?.length
    ? stateItems.reduce((s, i) => s + i.price * i.quantity, 0)
    : (isAuthenticated && serverCart?.data ? serverCart.data.totalPrice : localTotalPrice());

  const handleChange = (field: keyof AddressForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setAddress((p) => ({ ...p, [field]: e.target.value }));
  };

  // Compute discount from selected voucher based on subtotal of items from voucher's seller
  const { discount, voucherApplies } = useMemo(() => {
    if (!selectedVoucher) return { discount: 0, voucherApplies: false };
    const sellerSubtotal = cartItems.reduce((sum, item) => {
      const itemSellerId = 'sellerId' in item ? (item as any).sellerId : null;
      if (itemSellerId === selectedVoucher.sellerId) {
        return sum + item.price * item.quantity;
      }
      return sum;
    }, 0);
    if (sellerSubtotal === 0) return { discount: 0, voucherApplies: false };
    if (sellerSubtotal < (selectedVoucher.minOrderAmount || 0)) return { discount: 0, voucherApplies: false };
    let d = 0;
    if (selectedVoucher.discountType === 'PERCENT') {
      d = (sellerSubtotal * selectedVoucher.discountValue) / 100;
      if (selectedVoucher.maxDiscount && d > selectedVoucher.maxDiscount) d = selectedVoucher.maxDiscount;
    } else {
      d = selectedVoucher.discountValue;
    }
    if (d > sellerSubtotal) d = sellerSubtotal;
    return { discount: d, voucherApplies: true };
  }, [selectedVoucher, cartItems]);

  const finalTotal = Math.max(0, total - discount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    if (!user) { navigate('/login', { state: { from: location } }); return; }
    if (cartItems.length === 0) return;

    const orderItems = cartItems.map((item: CartItemResponse | LocalCartItem) => {
      if ('productId' in item && !('id' in item && typeof (item as CartItemResponse).id === 'string' && (item as CartItemResponse).productId)) {
        // LocalCartItem
        const local = item as LocalCartItem;
        return {
          productId: local.productId,
          productName: local.name,
          productImage: local.image || null,
          quantity: local.quantity,
          price: local.price,
          variantId: null,
          sellerId: local.sellerId ?? null,
        };
      } else {
        // CartItemResponse from server
        const server = item as CartItemResponse;
        return {
          productId: server.productId,
          productName: server.name,
          productImage: server.image,
          quantity: server.quantity,
          price: server.price,
          variantId: server.variantId,
          sellerId: server.sellerId,
        };
      }
    });

    setIsProcessingPayment(true);
    
    try {
      const order = await createOrder.mutateAsync({
        items: orderItems,
        shippingAddress: {
          fullName: address.fullName,
          phoneNumber: address.phoneNumber,
          street: address.street,
          ward: address.ward,
          district: address.district,
          province: address.province,
          postalCode: address.postalCode,
        },
        paymentMethod,
        voucherId: voucherApplies && selectedVoucher ? selectedVoucher.id : undefined,
      } as any);

      if (paymentMethod === 'ONLINE') {
        try {
          const res = await paymentService.createPaymentIntent({
            orderId: order.id,
            amount: total,
            currency: 'vnd',
          });
          
          if (!res.clientSecret) {
            setOrderError('Không thể khởi tạo thanh toán. Vui lòng thử lại.');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }

          await stripeFormRef.current?.confirmPayment(res.clientSecret);
          // onPaymentSuccess callback sẽ handle navigate
        } catch (error: any) {
          const msg = error?.response?.data?.error
            || error?.response?.data?.message
            || error?.message
            || 'Lỗi tạo thanh toán Stripe.';
          setOrderError(msg);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        // COD logic
        await clearCheckedOutItems();
        toast.success('Đặt hàng thành công!');
        navigate(`/orders/${order.id}`);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? 'Đặt hàng thất bại. Vui lòng thử lại.';
      setOrderError(msg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsProcessingPayment(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Giỏ hàng trống</h2>
          <button onClick={() => navigate('/products')} className="mt-4 text-orange-500 font-medium hover:underline">
            Quay lại mua sắm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <button onClick={() => navigate('/cart')} className="hover:text-orange-500 transition-colors">
              Giỏ hàng
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-medium">Thanh toán</span>
          </nav>
          <h1 className="text-2xl font-bold text-gray-900">Xác nhận đơn hàng</h1>
        </div>

        <form onSubmit={handleSubmit}>
          {orderError && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{orderError}</p>
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left */}
            <div className="lg:col-span-2 space-y-6">

              {/* Delivery Address */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <div className="flex items-center gap-2 mb-5">
                  <MapPin className="w-5 h-5 text-orange-500" />
                  <h2 className="font-semibold text-gray-900">Địa chỉ giao hàng</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> Họ và tên <span className="text-red-500">*</span></span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Nguyễn Văn A"
                      value={address.fullName}
                      onChange={handleChange('fullName')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Số điện thoại <span className="text-red-500">*</span></span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="0912 345 678"
                      value={address.phoneNumber}
                      onChange={handleChange('phoneNumber')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Địa chỉ cụ thể (số nhà, đường) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="123 Đường Đinh Tiên Hoàng"
                      value={address.street}
                      onChange={handleChange('street')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Phường / Xã <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Bến Thành"
                      value={address.ward}
                      onChange={handleChange('ward')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Quận / Huyện <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Quận 1"
                      value={address.district}
                      onChange={handleChange('district')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Tỉnh / Thành phố <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="TP. Hồ Chí Minh"
                      value={address.province}
                      onChange={handleChange('province')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Mã bưu điện</label>
                    <input
                      type="text"
                      placeholder="700000"
                      value={address.postalCode}
                      onChange={handleChange('postalCode')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Ghi chú (không bắt buộc)</label>
                    <textarea
                      rows={2}
                      placeholder="Ghi chú thêm cho người giao hàng..."
                      value={address.note}
                      onChange={handleChange('note')}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <div className="flex items-center gap-2 mb-5">
                  <CreditCard className="w-5 h-5 text-orange-500" />
                  <h2 className="font-semibold text-gray-900">Phương thức thanh toán</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { key: 'COD' as const, label: 'Thanh toán khi nhận hàng', desc: 'Trả tiền mặt cho shipper', icon: <Truck className="w-5 h-5" /> },
                    { key: 'ONLINE' as const, label: 'Thanh toán trực tuyến', desc: 'Chuyển khoản / Ví điện tử', icon: <CreditCard className="w-5 h-5" /> },
                  ].map((method) => (
                    <button
                      key={method.key}
                      type="button"
                      onClick={() => setPaymentMethod(method.key)}
                      className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${paymentMethod === method.key ? 'border-orange-400 bg-orange-50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}
                    >
                      <div className={`p-2 rounded-lg ${paymentMethod === method.key ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'}`}>
                        {method.icon}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-gray-900">{method.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{method.desc}</p>
                      </div>
                      {paymentMethod === method.key && <CheckCircle2 className="w-5 h-5 text-orange-500 ml-auto shrink-0 mt-0.5" />}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'ONLINE' && (
                  <Elements stripe={stripePromise}>
                    <StripePaymentForm
                      ref={stripeFormRef}
                      onPaymentSuccess={async () => {
                        toast.success('Thanh toán thẻ thành công! Đơn hàng đã được xác nhận.');
                        await clearCheckedOutItems();
                        navigate('/orders');
                      }}
                      onPaymentError={(err) => {
                        setOrderError(err);
                        setIsProcessingPayment(false);
                      }}
                    />
                  </Elements>
                )}
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="font-semibold text-gray-900 mb-4">Sản phẩm đã chọn ({cartItems.length})</h2>
                <ul className="space-y-3">
                  {cartItems.map((item: CartItemResponse | LocalCartItem) => {
                    const key = 'productId' in item ? (item as LocalCartItem).productId : (item as CartItemResponse).id;
                    const imageUrl = 'image' in item ? (item as LocalCartItem).image : undefined;
                    return (
                      <li key={key} className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                          {imageUrl ? (
                            <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ShoppingBag className="w-5 h-5 text-gray-300" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                          <p className="text-xs text-gray-500">x{item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-gray-900 shrink-0">{formatPrice(item.price * item.quantity)}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Right: Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
                <h2 className="text-lg font-bold text-gray-900 mb-5">Tổng thanh toán</h2>

                {/* Voucher selector */}
                <div className="mb-5 rounded-xl border border-orange-200 bg-orange-50/50 p-3">
                  {selectedVoucher ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Ticket className="h-4 w-4 text-orange-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-orange-700 truncate">{selectedVoucher.code}</p>
                          {voucherApplies ? (
                            <p className="text-xs text-green-600">Giảm {formatPrice(discount)}</p>
                          ) : (
                            <p className="text-xs text-red-500">Không đủ điều kiện áp dụng</p>
                          )}
                        </div>
                      </div>
                      <button type="button" onClick={() => setSelectedVoucher(null)} className="p-1 hover:bg-orange-100 rounded">
                        <X className="h-4 w-4 text-orange-500" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setVoucherPickerOpen(true)}
                      className="flex w-full items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700"
                    >
                      <Ticket className="h-4 w-4" />
                      Chọn voucher ({savedVouchers.length})
                    </button>
                  )}
                </div>

                <div className="space-y-3 mb-5 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Tạm tính ({cartItems.length} sản phẩm)</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  {voucherApplies && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá voucher</span>
                      <span>- {formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Phí vận chuyển</span>
                    <span className="text-green-600 font-medium">Miễn phí</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Thanh toán</span>
                    <span className="font-medium">{paymentMethod === 'COD' ? 'COD' : 'Online'}</span>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between font-bold text-xl text-gray-900">
                    <span>Tổng cộng</span>
                    <span className="text-orange-500">{formatPrice(finalTotal)}</span>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={createOrder.isPending || isProcessingPayment}
                  className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-md shadow-orange-200 hover:shadow-orange-300"
                >
                  {(createOrder.isPending || isProcessingPayment) ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Xác nhận đặt hàng
                    </>
                  )}
                </button>
                <p className="text-xs text-center text-gray-400 mt-3">
                  Bằng cách đặt hàng, bạn đồng ý với{' '}
                  <span className="text-orange-500 cursor-pointer hover:underline">Điều khoản dịch vụ</span>
                </p>
              </div>
            </div>
          </div>
        </form>

        {voucherPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="max-h-[80vh] w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h3 className="text-base font-bold text-gray-900">Chọn voucher</h3>
                <button onClick={() => setVoucherPickerOpen(false)} className="p-1 hover:bg-gray-100 rounded">
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
                {savedVouchers.length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-400">
                    Bạn chưa có voucher nào. Hãy lưu voucher từ trang shop.
                  </p>
                ) : (
                  savedVouchers.map((v) => {
                    const itemsForSeller = cartItems.filter((i: any) => i.sellerId === v.sellerId);
                    const subtotal = itemsForSeller.reduce((s, i) => s + i.price * i.quantity, 0);
                    const valid = subtotal > 0 && subtotal >= (v.minOrderAmount || 0);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!valid}
                        onClick={() => { setSelectedVoucher(v); setVoucherPickerOpen(false); }}
                        className={`flex w-full items-start justify-between rounded-lg border-2 p-3 text-left transition-colors ${
                          valid ? 'border-orange-200 hover:border-orange-400' : 'border-gray-200 opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-orange-600">{v.code}</p>
                          <p className="text-xs text-gray-600">
                            {v.discountType === 'PERCENT' ? `Giảm ${v.discountValue}%` : `Giảm ${formatPrice(v.discountValue)}`}
                            {v.maxDiscount && v.discountType === 'PERCENT' ? ` (tối đa ${formatPrice(v.maxDiscount)})` : ''}
                          </p>
                          {v.minOrderAmount > 0 && (
                            <p className="mt-0.5 text-xs text-gray-500">Đơn tối thiểu {formatPrice(v.minOrderAmount)}</p>
                          )}
                          {!valid && subtotal === 0 && (
                            <p className="mt-1 text-xs text-red-500">Không có sản phẩm của shop này trong đơn</p>
                          )}
                          {!valid && subtotal > 0 && subtotal < (v.minOrderAmount || 0) && (
                            <p className="mt-1 text-xs text-red-500">Chưa đạt đơn tối thiểu</p>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
