import { Clock, Zap, MapPin, CheckCircle2, ChevronRight, PackageCheck, Timer, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductGrid from '@/features/product/components/ProductGrid';
import { ProductGridSkeleton } from '@/features/product/components/ProductSkeleton';
import { useProducts } from '@/features/product/hooks/useProducts';
import { useAllActiveVouchers, useSaveVoucher } from '@/features/shop/hooks/useShop';
import VoucherCard from '@/features/shop/components/VoucherCard';

// --- HELPER COMPONENTS ---

const HeaderTitle = ({ title, subtitle, icon: Icon }: { title: string, subtitle?: string, icon: any }) => (
  <div className="mb-10 text-center flex flex-col items-center">
    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-100 text-amber-600 font-bold text-sm mb-4 border border-amber-200">
      <Icon className="w-5 h-5" /> {title.toUpperCase()}
    </div>
    <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
      {subtitle}
    </h2>
  </div>
);


export default function ExpressCampaignPage() {
  const { data: newProducts, isLoading } = useProducts({ size: 8, sort: 'newest' });
  const { data: activeVouchers, isLoading: loadingVouchers } = useAllActiveVouchers();
  const { mutate: saveVoucher, isPending } = useSaveVoucher();

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      
      {/* 1. Hero Section - Flat Amber Design */}
      <div className="bg-amber-400 pt-16 pb-32 px-4 relative rounded-b-[3rem] border-b border-amber-500">
         <div className="max-w-4xl mx-auto relative z-10 text-center">
            
            <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-6">
               <Timer className="w-10 h-10 text-amber-500" />
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 leading-tight">
              Giao Hàng Siêu Tốc
            </h1>
            
            <p className="text-slate-800 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-10">
               Cần gấp? Có liền! Đặt hàng ngay để trải nghiệm tốc độ giao hàng 2H trong nội thành. Trễ hẹn đền bù voucher ngay lập tức.
            </p>

            <button className="bg-slate-900 hover:bg-slate-800 text-white px-10 py-4 rounded-full font-bold text-lg shadow-sm transition-transform hover:-translate-y-1 mx-auto flex items-center justify-center gap-2">
               Mua Ngay Nhận Liền <ArrowRight className="w-5 h-5" />
            </button>
         </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-20">
        
        {/* 2. Fast Delivery Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
           <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                 <PackageCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Đóng Gói Chớp Nhoáng</h3>
              <p className="text-slate-500 text-sm">Đơn hàng được ưu tiên xử lý và đóng gói ngay trong vòng 15 phút.</p>
           </div>
           <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
                 <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Theo Dõi Trực Tiếp</h3>
              <p className="text-slate-500 text-sm">Định vị Shipper theo thời gian thực. Biết chính xác vị trí gói hàng.</p>
           </div>
           <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                 <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Cam Kết Thời Gian</h3>
              <p className="text-slate-500 text-sm">Giao đúng 2 tiếng trong nội thành. Trễ hẹn nhận Voucher đền bù.</p>
           </div>
        </div>

        {/* 3. Real Vouchers */}
        <div className="mb-20">
           <HeaderTitle title="Voucher Tốc Độ" subtitle="Săn mã Hỏa Tốc, chốt đơn tức thì" icon={Zap} />
           {loadingVouchers ? (
              <div className="text-center text-slate-500 py-10">Đang tải voucher...</div>
           ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {activeVouchers?.slice(0, 3).map((voucher) => (
                    <VoucherCard 
                      key={voucher.id} 
                      voucher={voucher} 
                      theme="amber"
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

        {/* 4. Products Recommend */}
        <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-slate-100 mb-10">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                <div>
                   <h3 className="font-bold text-2xl text-slate-800 mb-1">Gợi ý sản phẩm</h3>
                   <p className="text-slate-500 text-sm">Dành riêng cho bạn</p>
                </div>
                <Link to="/products" className="text-amber-600 text-sm font-bold flex items-center hover:bg-amber-50 px-4 py-2 rounded-full transition-colors border border-amber-100">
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
