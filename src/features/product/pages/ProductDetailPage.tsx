import { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useProductDetail, useProductReviews } from '@/features/product/hooks/useProducts';
import { useCategoryAttributes } from '@/features/product/hooks/useCategories';
import { useAuthStore } from '@/stores/authStore';
import { useAddToCart } from '@/features/cart/hooks/useCart';
import RatingStars from '@/components/common/RatingStars';
import { formatPrice, formatDate } from '@/utils/format';
import { ShoppingCart, MessageCircle, Minus, Plus, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, isError } = useProductDetail(id!);
  const { data: reviews } = useProductReviews(id!);
  const { data: categoryAttributes } = useCategoryAttributes(product?.categoryId);
const { isAuthenticated } = useAuthStore();
  const location = useLocation();
  const serverAddToCart = useAddToCart();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number | null>(null);
if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="aspect-square rounded-xl bg-muted" />
            <div className="flex flex-col gap-4">
              <div className="h-8 w-3/4 rounded bg-muted" />
              <div className="h-6 w-1/3 rounded bg-muted" />
              <div className="h-20 rounded bg-muted" />
              <div className="h-12 w-1/2 rounded bg-muted" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-lg text-muted-foreground">Không tìm thấy sản phẩm.</p>
        <button
          onClick={() => navigate('/products')}
          className="mt-4 rounded-lg bg-primary px-6 py-2 text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  const selectedVariant = selectedVariantIndex !== null ? product.variants?.[selectedVariantIndex] ?? null : null;
  const effectivePrice = product.price + (selectedVariant?.additionalPrice ?? 0);
  const effectiveStock = selectedVariant ? selectedVariant.stock : product.stock;

  // Khi chưa chọn variant: tính khoảng giá min-max từ các variant để hiển thị (kiểu "9.000₫ - 10.000₫")
  const variantPrices = (product.variants ?? []).map((v) => product.price + (v.additionalPrice ?? 0));
  const minPrice = variantPrices.length > 0 ? Math.min(product.price, ...variantPrices) : product.price;
  const maxPrice = variantPrices.length > 0 ? Math.max(product.price, ...variantPrices) : product.price;
  const showPriceRange = !selectedVariant && variantPrices.length > 0 && minPrice !== maxPrice;

  const hasVariants = (product?.variants?.length ?? 0) > 0;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (hasVariants && !selectedVariant) {
      toast.error('Vui lòng chọn phân loại sản phẩm trước khi thêm vào giỏ hàng');
      return;
    }
    const variantLabel = selectedVariant
      ? [selectedVariant.color, selectedVariant.size].filter(Boolean).join(' ').trim()
      : undefined;
    serverAddToCart.mutate({
      productId: product.id,
      name: product.name,
      image: product.images?.[0] || null,
      price: effectivePrice,
      quantity,
      variantId: selectedVariant?.id,
      variantName: variantLabel || undefined,
      sellerId: product.sellerId,
    });
  };

  const avgRating = product?.ratingAvg ?? (reviews && reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0);
  const totalReviewCount = product?.ratingCount ?? reviews?.length ?? 0;

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Back */}
      <button
        onClick={() => navigate('/products')}
        className="mb-4 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Quay lại
      </button>

      {/* Main */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* Images */}
        <div className="flex flex-col gap-3">
          <div className="aspect-square overflow-hidden rounded-xl border border-border bg-muted">
            <img
              src={product.images?.[selectedImage] || '/placeholder-product.png'}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                    selectedImage === i ? 'border-primary' : 'border-border'
                  }`}
                >
                  <img src={img} alt={`${product.name} - ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <h1 className="text-2xl font-bold text-foreground">{product.name}</h1>

          <RatingStars rating={avgRating} reviewCount={totalReviewCount} size="md" />

          <p className="text-3xl font-bold text-orange-500">
            {showPriceRange
              ? `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`
              : formatPrice(effectivePrice)}
          </p>

          {product.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          )}

          {/* Thông tin chi tiết theo danh mục (admin cấu hình, seller nhập) */}
          {categoryAttributes && categoryAttributes.length > 0 && product.attributes && (() => {
            const rows = categoryAttributes
              .filter((attr) => {
                const v = (product.attributes as Record<string, unknown>)[attr.name];
                return v != null && String(v).trim() !== '';
              });
            if (rows.length === 0) return null;
            return (
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="mb-2 text-sm font-semibold">Thông tin chi tiết</p>
                <dl className="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 text-sm">
                  {rows.map((attr) => (
                    <div key={attr.id} className="contents">
                      <dt className="text-muted-foreground">{attr.label}</dt>
                      <dd className="font-medium">
                        {String((product.attributes as Record<string, unknown>)[attr.name])}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })()}

          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Kho:</span>
            <span className={effectiveStock > 0 ? 'text-green-600 font-medium' : 'text-red-500 font-medium'}>
              {effectiveStock > 0 ? `Còn ${effectiveStock} sản phẩm` : 'Hết hàng'}
            </span>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="text-base font-medium">Phân loại:</span>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedVariantIndex(selectedVariantIndex === i ? null : i)}
                    disabled={variant.stock === 0}
                    className={`min-w-[80px] rounded-sm border px-4 py-2.5 text-sm transition-colors
                      ${selectedVariantIndex === i
                        ? 'border-primary bg-primary/10 text-primary font-semibold'
                        : variant.stock === 0
                          ? 'border-border text-muted-foreground line-through cursor-not-allowed opacity-50'
                          : 'border-border hover:border-primary hover:text-primary'
                      }`}
                  >
                    {variant.color || variant.size || `Loại ${i + 1}`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          {effectiveStock > 0 && (
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center rounded-lg border border-border">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[3rem] text-center text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(effectiveStock, q + 1))}
                  className="px-3 py-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={hasVariants && !selectedVariant}
                title={hasVariants && !selectedVariant ? 'Vui lòng chọn phân loại' : undefined}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="h-4 w-4" />
                Thêm vào giỏ hàng
              </button>
            </div>
          )}

          {/* Chat with seller */}
          <button
            onClick={() => {
              if (!isAuthenticated) { navigate('/login'); return; }
              if (!product.sellerId) {
                toast.error('Không tìm thấy thông tin người bán. Vui lòng thử lại sau.');
                return;
              }
              navigate(`/chat?sellerId=${product.sellerId}&productId=${product.id}`);
            }}
            className="flex items-center justify-center gap-2 rounded-lg border border-primary px-6 py-3 text-sm font-medium text-primary hover:bg-primary/5 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Chat với người bán
          </button>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12">
        <h2 className="mb-6 text-xl font-bold text-foreground">
          Đánh giá sản phẩm ({totalReviewCount})
        </h2>

        {/* Review List */}
        {reviews && reviews.length > 0 ? (
          <div className="flex flex-col gap-4">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-xl border border-border bg-card p-4">
                <div className="mb-2 flex items-center justify-between">
                  <RatingStars rating={review.rating} />
                  <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                </div>
                <p className="text-sm text-foreground">{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Chưa có đánh giá nào cho sản phẩm này.</p>
        )}
      </div>
    </div>
  );
}
