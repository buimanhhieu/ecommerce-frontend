import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProductDetail, useProductReviews, useCreateReview } from '@/features/product/hooks/useProducts';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useAddToCart } from '@/features/cart/hooks/useCart';
import RatingStars from '@/components/common/RatingStars';
import { formatPrice, formatDate } from '@/utils/format';
import { ShoppingCart, MessageCircle, Minus, Plus, ChevronLeft, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, isError } = useProductDetail(id!);
  const { data: reviews } = useProductReviews(id!);
  const { mutate: createReview, isPending: isReviewPending } = useCreateReview();
  const { isAuthenticated } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);
  const serverAddToCart = useAddToCart();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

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

  const handleAddToCart = () => {
    if (isAuthenticated) {
      serverAddToCart.mutate({
        productId: product.id,
        name: product.name,
        image: product.images?.[0] || null,
        price: effectivePrice,
        quantity,
        variantId: selectedVariant?.id,
        sellerId: product.sellerId,
      });
    } else {
      addItem({
        productId: product.id,
        name: product.name,
        price: effectivePrice,
        image: product.images?.[0] || '',
        quantity,
        sellerId: product.sellerId,
      });
      toast.success('Đã thêm vào giỏ hàng!');
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    createReview(
      { productId: product.id, payload: { rating: reviewRating, comment: reviewComment } },
      {
        onSuccess: () => {
          toast.success('Đã gửi đánh giá!');
          setReviewComment('');
          setReviewRating(5);
        },
        onError: () => toast.error('Không thể gửi đánh giá. Vui lòng thử lại.'),
      }
    );
  };

  const avgRating = reviews && reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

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

          <RatingStars rating={avgRating} reviewCount={reviews?.length || 0} size="md" />

          <p className="text-3xl font-bold text-orange-500">{formatPrice(effectivePrice)}</p>

          {product.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          )}

          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Kho:</span>
            <span className={effectiveStock > 0 ? 'text-green-600 font-medium' : 'text-red-500 font-medium'}>
              {effectiveStock > 0 ? `Còn ${effectiveStock} sản phẩm` : 'Hết hàng'}
            </span>
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Phân loại:</span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedVariantIndex(selectedVariantIndex === i ? null : i)}
                    disabled={variant.stock === 0}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors
                      ${selectedVariantIndex === i
                        ? 'border-primary bg-primary/10 text-primary font-semibold'
                        : variant.stock === 0
                          ? 'border-border text-muted-foreground line-through cursor-not-allowed opacity-50'
                          : 'border-border hover:border-primary hover:text-primary'
                      }`}
                  >
                    {variant.color || variant.size || `Loại ${i + 1}`}
                    {variant.additionalPrice > 0 && ` (+${formatPrice(variant.additionalPrice)})`}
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
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-orange-600 transition-colors"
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
          Đánh giá sản phẩm ({reviews?.length || 0})
        </h2>

        {/* Review Form */}
        {isAuthenticated && (
          <form onSubmit={handleSubmitReview} className="mb-8 rounded-xl border border-border bg-card p-4">
            <p className="mb-3 text-sm font-medium">Viết đánh giá của bạn:</p>
            <div className="mb-3 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-0.5"
                >
                  <Star
                    className={`h-6 w-6 transition-colors ${
                      star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn..."
              rows={3}
              className="mb-3 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
            <button
              type="submit"
              disabled={isReviewPending || !reviewComment.trim()}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {isReviewPending ? 'Đang gửi...' : 'Gửi đánh giá'}
            </button>
          </form>
        )}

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
