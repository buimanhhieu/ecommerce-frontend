import { Link } from 'react-router-dom';
import { ArrowRight, Star, Shield, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useProducts } from '@/features/product/hooks/useProducts';
import ProductGrid from '@/features/product/components/ProductGrid';
import { ProductGridSkeleton } from '@/features/product/components/ProductSkeleton';

export default function HomePage() {
  const { data: newProducts, isLoading } = useProducts({ size: 4, sort: 'newest' });

  return (
    <div className="flex flex-col gap-24 pb-24">
      {/* Minimalist Hero Section */}
      <section className="relative mt-8 px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-[#FAFAFA] min-h-[500px] sm:min-h-[600px] flex items-center">
          {/* Background image & gradient */}
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-multiply" 
            style={{ 
              backgroundImage: 'url("https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80")' 
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#e9eff5]/50 to-transparent"></div>
          
          <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <h1 className="text-4xl font-bold tracking-tight text-secondary sm:text-6xl lg:text-7xl">
                  Thiết bị gia dụng <br />
                  <span className="text-primary">thế hệ mới</span>
                </h1>
              </motion.div>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                className="mt-6 max-w-lg text-lg leading-8 text-gray-600"
              >
                Tối ưu hoá không gian sống với bộ sưu tập Home Appliances mang thiết kế tối giản, công năng đa dạng và tiết kiệm năng lượng vượt trội.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
                className="mt-10 flex flex-wrap items-center gap-6"
              >
                <Link
                  to="/products?category=home-appliances"
                  className="rounded-full bg-primary px-8 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-primary/20 hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all duration-300 hover:scale-105"
                >
                  Mua sắm ngay
                </Link>
                <Link 
                  to="/products?category=home-appliances&sort=newest" 
                  className="text-sm font-semibold leading-6 text-secondary flex items-center gap-2 group hover:text-primary transition-colors"
                >
                  Thiết bị mới ra mắt <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="px-4 sm:px-6 lg:px-8 py-24 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-x-8 lg:gap-x-16">
            <div className="flex flex-col items-center text-center gap-6">
              <div className="text-primary hover:scale-110 transition-transform duration-300">
                <Star className="h-10 w-10 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-secondary mb-2">Chất lượng cao cấp</h3>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">Tuyển chọn khắt khe từ những thương hiệu uy tín nhất thế giới.</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center gap-6">
              <div className="text-primary hover:scale-110 transition-transform duration-300">
                <Shield className="h-10 w-10 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-secondary mb-2">Bảo hành trọn đời</h3>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">Cam kết đồng hành cùng sản phẩm trong suốt quá trình sử dụng.</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center gap-6">
              <div className="text-primary hover:scale-110 transition-transform duration-300">
                <TrendingUp className="h-10 w-10 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-secondary mb-2">Thiết kế hiện đại</h3>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xs mx-auto">Theo đuổi chủ nghĩa tối giản, mang lại vẻ đẹp vượt thời gian.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex items-end justify-between">
            <h2 className="text-3xl font-bold tracking-tight text-secondary">Hàng Mới Về</h2>
            <Link to="/products?sort=newest" className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1 group">
              Xem tất cả <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          
          <div className="mt-8">
            {isLoading ? (
              <ProductGridSkeleton count={4} />
            ) : newProducts && newProducts.content.length > 0 ? (
              <ProductGrid products={newProducts.content.slice(0, 4)} />
            ) : (
              <p className="text-gray-500">Chưa có sản phẩm mới nào.</p>
            )}
          </div>
        </div>
      </section>

      {/* Real-image Categories Section */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold tracking-tight text-secondary mb-12">Không Gian Sống</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <Link to="/products?category=living-room" className="group relative h-[400px] overflow-hidden rounded-2xl bg-gray-100 flex items-end p-8">
              <img 
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80" 
                alt="Phòng khách" 
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-opacity group-hover:from-black/70"></div>
              <h3 className="relative text-2xl font-bold text-white z-10 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                Phòng Khách
              </h3>
            </Link>
            
            <Link to="/products?category=kitchen" className="group relative h-[400px] overflow-hidden rounded-2xl bg-gray-100 flex items-end p-8">
              <img 
                src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&q=80" 
                alt="Nhà bếp" 
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-opacity group-hover:from-black/70"></div>
              <h3 className="relative text-2xl font-bold text-white z-10 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                Nhà Bếp
              </h3>
            </Link>

            <Link to="/products?category=bedroom" className="group relative h-[400px] overflow-hidden rounded-2xl bg-gray-100 flex items-end p-8">
              <img 
                src="https://images.unsplash.com/photo-1505693314120-0d443867891c?w=800&q=80" 
                alt="Phòng ngủ" 
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-opacity group-hover:from-black/70"></div>
              <h3 className="relative text-2xl font-bold text-white z-10 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                Phòng Ngủ
              </h3>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
