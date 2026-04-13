import { Link } from 'react-router-dom';
import { Package, ShoppingBag, BarChart2, Store } from 'lucide-react';

export default function SellerDashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="flex items-center justify-center w-20 h-20 bg-primary/10 rounded-2xl mx-auto mb-6">
          <Store className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-secondary mb-3">Kênh bán hàng</h1>
        <p className="text-secondary/60 mb-8">
          Quản lý sản phẩm, đơn hàng và theo dõi doanh thu của bạn tại đây.
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <Link
            to="/seller/products"
            className="flex flex-col items-center gap-2 p-5 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-primary/40 hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <Package className="w-6 h-6 text-blue-500" />
            </div>
            <span className="text-sm font-semibold text-secondary">Sản phẩm</span>
          </Link>

          <Link
            to="/seller/orders"
            className="flex flex-col items-center gap-2 p-5 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-primary/40 hover:shadow-md transition-all group"
          >
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center group-hover:bg-orange-100 transition-colors">
              <ShoppingBag className="w-6 h-6 text-orange-500" />
            </div>
            <span className="text-sm font-semibold text-secondary">Đơn hàng</span>
          </Link>

          <div className="flex flex-col items-center gap-2 p-5 bg-white rounded-2xl shadow-sm border border-gray-100 opacity-50 cursor-not-allowed col-span-2">
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
              <BarChart2 className="w-6 h-6 text-green-500" />
            </div>
            <span className="text-sm font-semibold text-secondary">Doanh thu</span>
            <span className="text-xs text-secondary/40">Sắp ra mắt</span>
          </div>
        </div>
      </div>
    </div>
  );
}
