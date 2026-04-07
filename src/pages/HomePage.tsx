import { Link } from 'react-router-dom';
import { ArrowRight, Star, Shield, TrendingUp } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-24 pb-24">
      {/* Minimalist Hero Section */}
      <section className="relative mt-8 px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-secondary px-6 py-24 sm:px-12 sm:py-32 lg:px-24">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary to-secondary/80"></div>
          
          <div className="relative mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Định hình lại <br className="hidden sm:block" />
              <span className="text-primary">phong cách sống</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-white/80">
              Khám phá bộ sưu tập sản phẩm gia dụng và đời sống được chọn lọc kỹ càng, mang đến vẻ đẹp tối giản và tinh tế cho không gian của bạn.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                to="/products"
                className="rounded-full bg-primary px-8 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all hover:scale-105"
              >
                Khám phá ngay
              </Link>
              <Link to="/products?category=new" className="text-sm font-semibold leading-6 text-white flex items-center gap-2 group hover:text-primary transition-colors">
                Hàng mới về <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-x-8 lg:gap-x-16">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Star className="h-8 w-8 stroke-[1.5]" />
              </div>
              <h3 className="text-lg font-semibold text-secondary">Chất lượng cao cấp</h3>
              <p className="text-sm text-secondary/70 leading-relaxed max-w-xs">Tuyển chọn khắt khe từ những thương hiệu uy tín nhất thế giới.</p>
            </div>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Shield className="h-8 w-8 stroke-[1.5]" />
              </div>
              <h3 className="text-lg font-semibold text-secondary">Bảo hành trọn đời</h3>
              <p className="text-sm text-secondary/70 leading-relaxed max-w-xs">Cam kết đồng hành cùng sản phẩm trong suốt quá trình sử dụng.</p>
            </div>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <TrendingUp className="h-8 w-8 stroke-[1.5]" />
              </div>
              <h3 className="text-lg font-semibold text-secondary">Thiết kế hiện đại</h3>
              <p className="text-sm text-secondary/70 leading-relaxed max-w-xs">Theo đuổi chủ nghĩa tối giản, mang lại vẻ đẹp vượt thời gian.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories - Minimalist Line Icons Approach */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-secondary">Danh mục nổi bật</h2>
            <Link to="/products" className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1 group">
              Xem tất cả <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {/* These would normally map over categories from an API */}
            {['Nội thất', 'Trang trí', 'Nhà bếp', 'Làm việc', 'Phòng ngủ', 'Ánh sáng'].map((cat, i) => (
              <Link key={i} to={`/products?category=${cat}`} className="group flex flex-col items-center justify-center gap-4 rounded-3xl bg-white p-8 shadow-minimal hover:shadow-minimal-hover transition-all duration-300 hover:-translate-y-1">
                <div className="h-12 w-12 rounded-full bg-secondary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <div className="h-6 w-6 bg-secondary/80 group-hover:bg-primary transition-colors" style={{ maskImage: 'url(https://unpkg.com/lucide-static@0.321.0/icons/grid.svg)', maskSize: 'contain', WebkitMaskImage: 'url(https://unpkg.com/lucide-static@0.321.0/icons/grid.svg)', WebkitMaskSize: 'contain' }} />
                </div>
                <span className="text-sm font-semibold text-secondary group-hover:text-primary transition-colors">{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
