import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Wallet, Flame, ShieldCheck, Ticket, Gift, Clock, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import { useProducts } from '@/features/product/hooks/useProducts';
import ProductGrid from '@/features/product/components/ProductGrid';
import { ProductGridSkeleton } from '@/features/product/components/ProductSkeleton';

const UTILITIES = [
  { icon: Ticket, label: 'Voucher Giảm 50%', color: 'text-orange-500', bg: 'bg-orange-100' },
  { icon: Wallet, label: 'Thanh Toán Onl', color: 'text-blue-500', bg: 'bg-blue-100' },
  { icon: Truck, label: 'Miễn Phí Vận Chuyển', color: 'text-green-500', bg: 'bg-green-100' },
  { icon: Flame, label: 'Bắt Trend Giá Sốc', color: 'text-red-500', bg: 'bg-red-100' },
  { icon: ShieldCheck, label: 'Hàng Chính Hãng', color: 'text-indigo-500', bg: 'bg-indigo-100' },
  { icon: Gift, label: 'Quà Tặng Thẻ Nạp', color: 'text-pink-500', bg: 'bg-pink-100' },
  { icon: Clock, label: 'Giao Hàng Siêu Tốc', color: 'text-yellow-500', bg: 'bg-yellow-100' },
  { icon: CreditCard, label: 'Mua Trước Trả Sau', color: 'text-purple-500', bg: 'bg-purple-100' },
];

const MOCK_CATEGORIES = [
  { name: 'Điện thoại & Phụ kiện', slug: 'dien-thoai', img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100&h=100&fit=crop' },
  { name: 'Máy tính & Laptop', slug: 'laptop', img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=100&h=100&fit=crop' },
  { name: 'Thời trang Nam', slug: 'thoi-trang-nam', img: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=100&h=100&fit=crop' },
  { name: 'Thời trang Nữ', slug: 'thoi-trang-nu', img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100&h=100&fit=crop' },
  { name: 'Đồng hồ', slug: 'dong-ho', img: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=100&h=100&fit=crop' },
  { name: 'Giày dép', slug: 'giay-dep', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop' },
  { name: 'Thiết bị gia dụng', slug: 'home-appliances', img: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=100&h=100&fit=crop' },
  { name: 'Máy ảnh', slug: 'may-anh', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=100&h=100&fit=crop' },
  { name: 'Sức khỏe & Sắc đẹp', slug: 'suc-khoe', img: 'https://images.unsplash.com/photo-1596462502278-27bf85033e5a?w=100&h=100&fit=crop' },
  { name: 'Thể thao & Dã ngoại', slug: 'the-thao', img: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=100&h=100&fit=crop' },
  { name: 'Đồ chơi', slug: 'do-choi', img: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=100&h=100&fit=crop' },
  { name: 'Ô tô, Xe máy', slug: 'xe-co', img: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=100&h=100&fit=crop' },
];

export default function HomePage() {
  const { data: newProducts, isLoading } = useProducts({ size: 8, sort: 'newest' });

  return (
    <div className="flex flex-col pb-24 bg-[#FAFAFA]">
      {/* Marketplace Hero Banner */}
      <section className="relative mt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="relative overflow-hidden rounded-2xl bg-white min-h-[400px] flex items-center shadow-sm border border-gray-100">
          <div 
            className="absolute inset-0 bg-cover bg-[center_top_-4rem] opacity-30 mix-blend-multiply" 
            style={{ 
              backgroundImage: 'url("https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80")' 
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent"></div>
          
          <div className="relative w-full px-8 md:px-16">
            <div className="max-w-xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <div className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
                  Chiến dịch Mega Sale
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-secondary sm:text-5xl lg:text-6xl leading-tight">
                  Thiết bị gia dụng <br />
                  <span className="text-primary">thế hệ mới</span>
                </h1>
              </motion.div>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                className="mt-4 text-lg text-gray-600 font-medium"
              >
                Tối ưu hoá không gian sống với bộ sưu tập Home Appliances giảm đến 50%. Mua ngay hôm nay!
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/products?category=home-appliances"
                  className="rounded-full bg-primary px-8 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-primary/20 hover:bg-orange-600 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  Mua sắm ngay
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Utilities Icons Row (Marketplace Style) */}
      <section className="px-4 sm:px-6 lg:px-8 mt-10">
        <div className="mx-auto max-w-7xl bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4 overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
            {UTILITIES.map((u, i) => (
              <Link key={i} to="/products" className="flex flex-col items-center justify-center gap-3 group text-center min-w-[80px]">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${u.bg} ${u.color} group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                  <u.icon className="h-6 w-6 stroke-[2]" />
                </div>
                <span className="text-xs font-semibold text-secondary/80 leading-tight group-hover:text-primary transition-colors">{u.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Shopee-style Popular Categories Grid */}
      <section className="px-4 sm:px-6 lg:px-8 mt-10">
        <div className="mx-auto max-w-7xl bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center p-5 border-b border-gray-100 bg-white">
            <h2 className="text-lg font-bold text-secondary uppercase tracking-tight">Danh mục phổ biến</h2>
          </div>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 border-l border-t border-gray-100 bg-gray-50/50">
            {MOCK_CATEGORIES.map((c, i) => (
              <Link 
                key={i} 
                to={`/products?category=${c.slug}`} 
                className="group relative flex flex-col items-center justify-center p-4 h-36 border-r border-b border-gray-100 bg-white hover:z-10 hover:shadow-[0_0_20px_rgba(0,0,0,0.08)] transition-all duration-300"
              >
                <div className="h-16 w-16 mb-3 rounded-full flex items-center justify-center bg-gray-50 p-1 group-hover:-translate-y-1 transition-transform duration-300">
                  <img src={c.img} alt={c.name} className="h-full w-full object-cover rounded-full mix-blend-multiply" />
                </div>
                <span className="text-xs text-center font-medium text-secondary/80 group-hover:text-primary transition-colors line-clamp-2 px-1">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Suggested Products (Marketplace Style) */}
      <section className="px-4 sm:px-6 lg:px-8 mt-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex items-center justify-between border-b-2 border-primary pb-3">
            <h2 className="text-xl font-bold tracking-tight text-primary uppercase">Gợi Ý Hôm Nay</h2>
            <Link to="/products?sort=newest" className="text-sm font-semibold text-secondary hover:text-primary flex items-center gap-1 group transition-colors">
              Xem tất cả <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          
          <div className="mt-4">
            {isLoading ? (
              <ProductGridSkeleton count={8} />
            ) : newProducts && newProducts.content.length > 0 ? (
              <ProductGrid products={newProducts.content} />
            ) : (
              <div className="py-12 text-center text-gray-500 bg-white rounded-2xl border border-gray-100">
                Chưa có sản phẩm gợi ý nào.
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
