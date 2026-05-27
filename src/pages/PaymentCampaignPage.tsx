import { Wallet, Smartphone, ShieldCheck, ChevronRight, Zap, ArrowRight, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductGrid from '@/features/product/components/ProductGrid';
import { ProductGridSkeleton } from '@/features/product/components/ProductSkeleton';
import { useProducts } from '@/features/product/hooks/useProducts';
import { useAllActiveVouchers, useSaveVoucher } from '@/features/shop/hooks/useShop';
import VoucherCard from '@/features/shop/components/VoucherCard';

// --- HELPER COMPONENTS ---
const HeaderTitle = ({ title, subtitle, icon: Icon }: { title: string, subtitle?: string, icon: any }) => (
  <div className="mb-10 text-center flex flex-col items-center">
    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-blue-100 text-blue-600 font-bold text-sm mb-4 border border-blue-200">
      <Icon className="w-5 h-5" /> {title.toUpperCase()}
    </div>
    <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
      {subtitle}
    </h2>
  </div>
);


export default function PaymentCampaignPage() {
  const { data: newProducts, isLoading } = useProducts({ size: 8, sort: 'newest' });
  const { data: activeVouchers, isLoading: loadingVouchers } = useAllActiveVouchers();
  const { mutate: saveVoucher, isPending } = useSaveVoucher();

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      
      {/* 1. Hero Section - Clean Light Blue */}
      <div className="bg-blue-600 pt-16 pb-32 px-4 relative rounded-b-[3rem] shadow-sm">
         <div className="absolute inset-0 bg-blue-700/20" style={{ backgroundImage: 'radial-gradient(#ffffff22 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
         <div className="max-w-4xl mx-auto relative z-10 text-center">
            
            <div className="w-20 h-20 bg-white rounded-full shadow-lg flex items-center justify-center mx-auto mb-6">
               <Wallet className="w-10 h-10 text-blue-600" />
            </div>

            <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
              Đại Tiệc Thanh Toán Số
            </h1>
            
            <p className="text-blue-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto font-medium">
              Chạm là thanh toán. Liên kết tài khoản ngân hàng hoặc ví điện tử để nhận hàng ngàn ưu đãi độc quyền lên đến 500K.
            </p>

            <button className="bg-white hover:bg-blue-50 text-blue-700 px-10 py-4 rounded-full font-bold text-lg shadow-lg transition-transform hover:-translate-y-1 mx-auto flex items-center gap-2">
               Mở Ví Nhận Quà <ChevronRight className="w-5 h-5" />
            </button>
         </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-20">
        
        {/* 2. Process Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
           <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                 <Smartphone className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">1. Chọn phương thức</h3>
              <p className="text-slate-500 text-sm">Thêm thẻ tín dụng hoặc liên kết ví điện tử của bạn vào tài khoản mua sắm.</p>
           </div>
           <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                 <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">2. Xác thực an toàn</h3>
              <p className="text-slate-500 text-sm">Hệ thống bảo mật đa tầng mã hóa thông tin thanh toán tuyệt đối.</p>
           </div>
           <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                 <Gift className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">3. Thanh toán & Quà</h3>
              <p className="text-slate-500 text-sm">Hoàn tất đơn hàng cực nhanh và tự động áp dụng ưu đãi giảm giá.</p>
           </div>
        </div>

        {/* 3. Real Vouchers */}
        <div className="mb-20">
           <HeaderTitle title="Voucher Nổi Bật" subtitle="Ưu đãi từ các nhà bán hàng" icon={Zap} />
           {loadingVouchers ? (
              <div className="text-center text-slate-500 py-10">Đang tải voucher...</div>
           ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {activeVouchers?.slice(0, 3).map((voucher) => (
                    <VoucherCard 
                      key={voucher.id} 
                      voucher={voucher} 
                      theme="blue"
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

        {/* 4. Products */}
        <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-slate-100 mb-10">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                <div>
                   <h3 className="font-bold text-2xl text-slate-800">Gợi ý sản phẩm</h3>
                   <p className="text-slate-500 text-sm">Dành riêng cho bạn</p>
                </div>
                <Link to="/products" className="text-blue-600 text-sm font-bold flex items-center hover:bg-blue-50 px-4 py-2 rounded-full transition-colors">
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
