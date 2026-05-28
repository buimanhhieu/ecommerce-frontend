import { Flame, TrendingUp, ChevronRight, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductGrid from '@/features/product/components/ProductGrid';
import { ProductGridSkeleton } from '@/features/product/components/ProductSkeleton';
import { useProducts } from '@/features/product/hooks/useProducts';
import { useAllActiveVouchers, useSaveVoucher } from '@/features/shop/hooks/useShop';
import VoucherCard from '@/features/shop/components/VoucherCard';

// --- HELPER COMPONENTS ---

const HeaderTitle = ({ title, subtitle, icon: Icon }: { title: string, subtitle?: string, icon: any }) => (
  <div className="mb-10 text-center flex flex-col items-center">
    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-red-100 text-red-600 font-bold text-sm mb-4 border border-red-200">
      <Icon className="w-5 h-5" /> {title.toUpperCase()}
    </div>
    <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
      {subtitle}
    </h2>
  </div>
);

const RankItem = ({ rank, title, sales, image }: { rank: number, title: string, sales: string, image: string }) => (
  <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-red-200 transition-colors group">
     <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-lg">
        #{rank}
     </div>
     <div className="w-14 h-14 rounded-lg overflow-hidden bg-white">
        <img src={image} alt={title} className="w-full h-full object-cover" />
     </div>
     <div className="flex-1">
        <h4 className="font-bold text-slate-800 line-clamp-1 group-hover:text-red-600 transition-colors">{title}</h4>
        <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
           <TrendingUp className="w-3 h-3 text-red-500" /> {sales} lượt mua
        </p>
     </div>
  </div>
);

export default function TrendingCampaignPage() {
  const { data: newProducts, isLoading } = useProducts({ size: 8, sort: 'newest' });
  const { data: activeVouchers, isLoading: loadingVouchers } = useAllActiveVouchers();
  const { mutate: saveVoucher, isPending } = useSaveVoucher();

  return (
    <div className="min-h-screen bg-white pb-20 font-sans">
      
      {/* 1. Hero Section - Flat Red Design */}
      <div className="bg-red-50 pt-16 pb-32 px-4 relative rounded-b-[3rem] border-b border-red-100">
         <div className="max-w-4xl mx-auto relative z-10 text-center">
            
            <div className="w-20 h-20 bg-red-600 rounded-full shadow-md flex items-center justify-center mx-auto mb-6">
               <Flame className="w-10 h-10 text-white" />
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 leading-tight">
              Bắt Trend <span className="text-red-600">Giá Sốc</span>
            </h1>
            
            <p className="text-slate-600 text-lg md:text-xl mb-10 max-w-2xl mx-auto font-medium">
              Cập nhật ngay những siêu phẩm đang "làm mưa làm gió" trên thị trường với mức giá không thể hời hơn. Chốt đơn kẻo lỡ trend!
            </p>

            <button className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-full font-bold text-lg shadow-lg transition-transform hover:-translate-y-1 mx-auto flex items-center gap-2">
               Xem Bảng Xếp Hạng <ChevronRight className="w-5 h-5" />
            </button>
         </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-20">
        
        {/* 2. Hot Vouchers from Sellers */}
        <div className="mb-20">
           {loadingVouchers ? (
              <div className="text-center text-slate-500 py-10">Đang tải voucher...</div>
           ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {activeVouchers?.slice(0, 3).map((voucher) => (
                    <VoucherCard 
                      key={voucher.id} 
                      voucher={voucher} 
                      theme="red"
                      onSave={() => saveVoucher(voucher.id)}
                      loading={isPending}
                    />
                 ))}
                 {(!activeVouchers || activeVouchers.length === 0) && (
                    <div className="col-span-3 text-center text-slate-500">Hiện chưa có voucher nào.</div>
                 )}
              </div>
           )}
        </div>

        {/* 3. Trending Leaderboard */}
        <div className="mb-20">
           <HeaderTitle title="Bảng Xếp Hạng" subtitle="Top Tìm Kiếm Tuần Này" icon={TrendingUp} />
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <RankItem rank={1} title="Áo thun Local Brand mẫu mới 2026" sales="15,402" image="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" />
              <RankItem rank={2} title="Tai nghe Bluetooth chống ồn chủ động" sales="12,890" image="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" />
              <RankItem rank={3} title="Son kem lì Merzy bảng màu Hot" sales="9,654" image="https://images.unsplash.com/photo-1586495777744-4413f21062fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" />
              <RankItem rank={4} title="Balo laptop đa năng chống nước" sales="8,102" image="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" />
              <RankItem rank={5} title="Sạc dự phòng 20000mAh sạc nhanh" sales="7,945" image="https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" />
              <RankItem rank={6} title="Giày Sneaker nam nữ phối màu" sales="6,432" image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" />
           </div>
        </div>

        {/* 4. Products Recommend */}
        <div className="bg-slate-50 rounded-[2rem] p-6 md:p-10 shadow-sm border border-slate-100 mb-10">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
                <div>
                   <h3 className="font-bold text-2xl text-slate-800">Gợi ý sản phẩm</h3>
                   <p className="text-slate-500 text-sm">Dành riêng cho bạn</p>
                </div>
                <Link to="/products" className="text-red-600 text-sm font-bold flex items-center hover:bg-red-50 px-4 py-2 rounded-full transition-colors">
                    Xem thêm <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
            </div>
            {isLoading ? (
                <ProductGridSkeleton count={8} />
            ) : newProducts && newProducts.content.length > 0 ? (
                <ProductGrid products={newProducts.content.slice(0, 8)} />
            ) : null}
        </div>

      </div>
    </div>
  );
}
