import { ShieldCheck, Award, Crown, CheckCircle2, ChevronRight, Star, ArrowRight, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductGrid from '@/features/product/components/ProductGrid';
import { ProductGridSkeleton } from '@/features/product/components/ProductSkeleton';
import { useProducts } from '@/features/product/hooks/useProducts';
import { useAllActiveVouchers, useSaveVoucher } from '@/features/shop/hooks/useShop';
import VoucherCard from '@/features/shop/components/VoucherCard';

// --- HELPER COMPONENTS ---

const SectionHeading = ({ title, subtitle, icon: Icon }: { title: string, subtitle?: string, icon: any }) => (
  <div className="mb-10 text-center flex flex-col items-center">
    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm mb-4 border border-indigo-200">
      <Icon className="w-4 h-4" /> ĐỘC QUYỀN
    </div>
    <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
      {title}
    </h2>
    {subtitle && <p className="text-slate-500 mt-2 md:text-lg max-w-2xl">{subtitle}</p>}
  </div>
);

const PremiumBrandCard = ({ brand, logoText, cover, color }: { brand: string, logoText: string, cover: string, color: string }) => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-200 group">
     <div className="h-28 w-full overflow-hidden">
        <img src={cover} alt={brand} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
     </div>
     <div className="p-5 text-center -mt-8 relative z-10">
        <div className="w-16 h-16 mx-auto bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center mb-3">
           <div className={`w-12 h-12 flex items-center justify-center font-black tracking-widest text-white rounded-lg ${color} text-xs`}>
              {logoText}
           </div>
        </div>
        <h3 className="font-bold text-lg text-slate-800 mb-1">{brand}</h3>
        <p className="text-xs text-slate-500 mb-3">Gian hàng chính hãng</p>
        <button className="text-indigo-600 font-bold text-sm flex items-center justify-center mx-auto hover:text-indigo-700 transition-colors">
           Ghé thăm <ArrowRight className="w-4 h-4 ml-1" />
        </button>
     </div>
  </div>
);

export default function AuthenticCampaignPage() {
  const { data: newProducts, isLoading } = useProducts({ size: 12, sort: 'newest' });
  const { data: activeVouchers, isLoading: loadingVouchers } = useAllActiveVouchers();
  const { mutate: saveVoucher, isPending } = useSaveVoucher();

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      
      {/* 1. Hero Section - Clean Light Theme */}
      <div className="bg-white pt-16 pb-32 px-4 relative rounded-b-[3rem] border-b border-slate-200">
         <div className="max-w-4xl mx-auto relative z-10 text-center flex flex-col items-center">
            
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
               <ShieldCheck className="w-10 h-10 text-indigo-600" />
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight mb-6">
               Chuẩn Mực Hàng Hiệu
            </h1>
            
            <p className="text-slate-600 text-lg md:text-xl font-medium max-w-2xl mb-10">
               Trải nghiệm mua sắm đẳng cấp với các thương hiệu quốc tế. Cam kết 100% chính hãng, bảo hành toàn cầu.
            </p>

            <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-full font-bold text-lg shadow-sm transition-transform hover:-translate-y-1 mx-auto">
               Khám Phá Ngay
            </button>
         </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-20">
        
        {/* 2. Trust Badges */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 mb-20">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
              <div className="flex flex-col items-center text-center px-4 pt-4 md:pt-0">
                 <Shield className="w-8 h-8 text-indigo-600 mb-4" />
                 <h3 className="font-bold text-lg text-slate-800 mb-2">100% Chính Hãng</h3>
                 <p className="text-slate-500 text-sm">Hàng hóa có nguồn gốc xuất xứ rõ ràng, đền bù 200% nếu phát hiện hàng giả.</p>
              </div>
              <div className="flex flex-col items-center text-center px-4 pt-6 md:pt-0">
                 <CheckCircle2 className="w-8 h-8 text-indigo-600 mb-4" />
                 <h3 className="font-bold text-lg text-slate-800 mb-2">Đổi Trả Dễ Dàng</h3>
                 <p className="text-slate-500 text-sm">Miễn phí đổi trả trong 30 ngày cho mọi sản phẩm thuộc gian hàng chính hãng.</p>
              </div>
              <div className="flex flex-col items-center text-center px-4 pt-6 md:pt-0">
                 <Crown className="w-8 h-8 text-indigo-600 mb-4" />
                 <h3 className="font-bold text-lg text-slate-800 mb-2">Bảo Hành Toàn Cầu</h3>
                 <p className="text-slate-500 text-sm">Hưởng trọn vẹn chính sách bảo hành trực tiếp từ nhà sản xuất trên toàn cầu.</p>
              </div>
           </div>
        </div>

        {/* 3. Premium Brands */}
        <div className="mb-20">
           <SectionHeading title="Thương Hiệu Đỉnh Cao" subtitle="Tuyển tập những gian hàng chính hãng được yêu thích nhất" icon={Star} />
           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              <PremiumBrandCard 
                brand="APPLE" logoText="APPL" color="bg-slate-900" 
                cover="https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
              />
              <PremiumBrandCard 
                brand="SONY" logoText="SONY" color="bg-blue-600" 
                cover="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
              />
              <PremiumBrandCard 
                brand="NIKE" logoText="NIKE" color="bg-orange-600" 
                cover="https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
              />
              <PremiumBrandCard 
                brand="DIOR" logoText="DIOR" color="bg-slate-800" 
                cover="https://images.unsplash.com/photo-1590736969955-71cc94801759?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
              />
           </div>
        </div>

        {/* 4. Real Seller Vouchers */}
        <div className="mb-20">
           <div className="flex justify-between items-end mb-8">
              <div>
                 <h2 className="text-2xl font-black text-slate-800 mb-2">Ưu Đãi Từ Cửa Hàng</h2>
                 <p className="text-slate-500">Mã giảm giá trực tiếp từ các gian hàng uy tín</p>
              </div>
           </div>
           
           {loadingVouchers ? (
              <div className="text-center text-slate-500 py-10">Đang tải voucher...</div>
           ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {activeVouchers?.slice(0, 3).map((voucher) => (
                    <VoucherCard 
                      key={voucher.id} 
                      voucher={voucher} 
                      theme="indigo"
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

        {/* 5. Products Recommend */}
        <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-slate-100 mb-10">
            <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
                <div>
                    <h3 className="font-bold text-2xl text-slate-800 mb-1">Gợi ý sản phẩm</h3>
                    <p className="text-slate-500 text-sm">Dành riêng cho bạn</p>
                </div>
                <Link to="/products" className="text-indigo-600 text-sm font-bold flex items-center hover:bg-indigo-50 px-4 py-2 rounded-full transition-colors border border-indigo-100">
                    Xem thêm <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
            </div>
            {isLoading ? (
                <ProductGridSkeleton count={8} />
            ) : newProducts && newProducts.content.length > 0 ? (
                <ProductGrid products={newProducts.content.slice(0, 12)} />
            ) : null}
        </div>

      </div>
    </div>
  );
}
