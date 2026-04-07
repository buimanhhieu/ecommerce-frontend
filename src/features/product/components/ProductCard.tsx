import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import type { Product } from '@/types/api.types';
import { formatPrice } from '@/utils/format';
import RatingStars from '@/components/common/RatingStars';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const mainImage = product.images?.[0] || '/placeholder-product.png';

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      {/* Image */}
      <Link to={`/products/${product.id}`} className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={mainImage}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {product.status !== 'ACTIVE' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
              Ngưng bán
            </span>
          </div>
        )}
      </Link>

      {/* Quick Add to Cart (hover overlay) */}
      {onAddToCart && product.status === 'ACTIVE' && product.stockQuantity > 0 && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onAddToCart(product);
          }}
          className="absolute bottom-[calc(40%+1rem)] left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-orange-500 px-4 py-2 text-sm font-medium text-white shadow-lg opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 translate-y-2 hover:bg-orange-600"
        >
          <ShoppingCart className="h-4 w-4" />
          Thêm vào giỏ
        </button>
      )}

      {/* Info */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex flex-col gap-1.5">
          <span className="text-lg font-bold text-orange-500">
            {formatPrice(product.price)}
          </span>

          <div className="flex items-center justify-between">
            <RatingStars rating={0} reviewCount={0} />
            {product.stockQuantity <= 5 && product.stockQuantity > 0 && (
              <span className="text-[10px] font-medium text-red-500">
                Còn {product.stockQuantity}
              </span>
            )}
            {product.stockQuantity === 0 && (
              <span className="text-[10px] font-medium text-red-500">Hết hàng</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ProductCard);
