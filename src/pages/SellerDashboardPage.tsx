import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Star,
  ArrowRight,
} from 'lucide-react';
import { useSellerStats } from '@/features/order/hooks/useSellerDashboard';
import { formatPrice } from '@/utils/format';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  loading: boolean;
}

function StatCard({ title, value, icon: Icon, iconBg, iconColor, loading }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon className={`w-6 h-6 ${iconColor}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-secondary/50 font-medium mb-1 truncate">{title}</p>
        {loading ? (
          <div className="animate-pulse h-7 w-24 bg-gray-200 rounded-lg" />
        ) : (
          <p className="text-2xl font-bold text-secondary truncate">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function SellerDashboardPage() {
  const { data: stats, isLoading } = useSellerStats();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-secondary">Tổng quan</h1>
          <p className="text-sm text-secondary/50 mt-1">Theo dõi hiệu suất cửa hàng của bạn</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Tổng đơn hàng"
            value={stats?.totalOrders ?? 0}
            icon={ShoppingBag}
            iconBg="bg-orange-50"
            iconColor="text-orange-500"
            loading={isLoading}
          />
          <StatCard
            title="Doanh thu"
            value={formatPrice(stats?.totalRevenue ?? 0)}
            icon={TrendingUp}
            iconBg="bg-green-50"
            iconColor="text-green-500"
            loading={isLoading}
          />
          <StatCard
            title="Sản phẩm đang bán"
            value={stats?.activeProducts ?? 0}
            icon={Package}
            iconBg="bg-blue-50"
            iconColor="text-blue-500"
            loading={isLoading}
          />
          <StatCard
            title="Đơn mới hôm nay"
            value={stats?.newOrdersToday ?? 0}
            icon={Star}
            iconBg="bg-purple-50"
            iconColor="text-purple-500"
            loading={isLoading}
          />
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/seller/products"
            className="flex items-center justify-between p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-primary/40 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Package className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="font-semibold text-secondary text-sm">Quản lý sản phẩm</p>
                <p className="text-xs text-secondary/40">Thêm, sửa, xoá sản phẩm</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-secondary/30 group-hover:text-primary transition-colors" />
          </Link>

          <Link
            to="/seller/orders"
            className="flex items-center justify-between p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-primary/40 hover:shadow-md transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                <ShoppingBag className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <p className="font-semibold text-secondary text-sm">Quản lý đơn hàng</p>
                <p className="text-xs text-secondary/40">Xử lý và theo dõi đơn hàng</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-secondary/30 group-hover:text-primary transition-colors" />
          </Link>
        </div>

      </div>
    </div>
  );
}
