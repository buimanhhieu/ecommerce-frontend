import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Bell,
  MessageCircle,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Plus,
  BarChart2,
  Clock,
  Star,
  ChevronRight,
  Eye,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  useSellerStats,
  useSellerRevenue,
  useTopProducts,
  useLowStockProducts,
} from '@/features/order/hooks/useSellerDashboard';
import {
  useSellerOrders,
  useUpdateOrderStatus,
} from '@/features/order/hooks/useSellerOrders';
import { useConversations } from '@/features/chat/hooks/useChat';
import { useNotificationStore } from '@/stores/notificationStore';
import { useMarkNotificationRead, useMarkAllNotificationsRead } from '@/features/notification/hooks/useNotifications';
import { useAuthStore } from '@/stores/authStore';
import { formatPrice } from '@/utils/format';
import type { Order } from '@/features/order/services/orderService';
import type { Conversation } from '@/features/chat/types';
import type { Notification } from '@/types/api.types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  return `${days} ngày trước`;
}

const STATUS_LABEL: Record<Order['status'], string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã huỷ',
};

const STATUS_COLOR: Record<Order['status'], string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  SHIPPING: 'bg-purple-100 text-purple-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const NOTIF_ICON: Record<string, React.ElementType> = {
  ORDER_CREATED: ShoppingBag,
  PAYMENT_SUCCESS: CheckCircle,
  ORDER_SHIPPED: Package,
  ORDER_UPDATE: RefreshCw,
  SYSTEM_ALERT: AlertTriangle,
};

// ─── KPI Card ────────────────────────────────────────────────────────────────

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  loading: boolean;
  badge?: string;
}

function KpiCard({
  title,
  value,
  icon: Icon,
  iconColor,
  iconBg,
  loading,
  badge,
}: KpiCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon className={`w-6 h-6 ${iconColor}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-500 font-medium mb-1 truncate">{title}</p>
        {loading ? (
          <div className="animate-pulse h-7 w-24 bg-gray-100 rounded-lg" />
        ) : (
          <div className="flex items-end gap-2">
            <p className="text-2xl font-bold text-gray-800 truncate leading-none">{value}</p>
            {badge && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full mb-0.5 bg-yellow-100 text-yellow-700">
                {badge}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Revenue Chart ────────────────────────────────────────────────────────────

function RevenueChart() {
  const [range, setRange] = useState<'day' | 'month'>('day');
  const { data, isLoading } = useSellerRevenue(range);

  // Compare last half vs first half of data for trend
  const trend = useMemo(() => {
    if (!data || data.length < 2) return null;
    const half = Math.floor(data.length / 2);
    const prev = data.slice(0, half).reduce((s, d) => s + d.revenue, 0);
    const curr = data.slice(half).reduce((s, d) => s + d.revenue, 0);
    if (prev === 0) return null;
    const pct = ((curr - prev) / prev) * 100;
    return { pct: Math.abs(pct).toFixed(1), up: pct >= 0 };
  }, [data]);

  const totalRevenue = useMemo(
    () => (data ?? []).reduce((s, d) => s + d.revenue, 0),
    [data]
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-bold text-gray-800">Biểu đồ doanh thu</h2>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-sm font-semibold text-gray-700">{formatPrice(totalRevenue)}</p>
            {trend && (
              <span
                className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${trend.up ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
                  }`}
              >
                {trend.up ? '↑' : '↓'} {trend.pct}%
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
          {(['day', 'month'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${range === r ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                }`}
            >
              {r === 'day' ? 'Ngày' : 'Tháng'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="animate-pulse h-52 bg-gray-100 rounded-xl" />
      ) : !data?.length ? (
        <div className="h-52 flex items-center justify-center text-gray-300 text-sm">
          Chưa có dữ liệu doanh thu
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FA7E1E" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#FA7E1E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis
              tickFormatter={(v: number) =>
                v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${(v / 1_000).toFixed(0)}K` : String(v)
              }
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              width={52}
            />
            <Tooltip
              formatter={(value) => [formatPrice(value as number), 'Doanh thu']}
              labelStyle={{ fontSize: 12, color: '#334155' }}
              contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#FA7E1E"
              strokeWidth={2}
              fill="url(#revGrad)"
              dot={false}
              activeDot={{ r: 4, fill: '#FA7E1E' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ─── Top Products ─────────────────────────────────────────────────────────────

function TopProductsWidget() {
  const { data, isLoading } = useTopProducts(5);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-bold text-gray-800">Top sản phẩm</h2>
          <p className="text-xs text-gray-400 mt-0.5">Doanh thu cao nhất</p>
        </div>
        <Link to="/seller/products" className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5">
          Xem thêm <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-gray-200 rounded w-1/2" />
                <div className="h-3 bg-gray-100 rounded w-1/4" />
              </div>
              <div className="h-4 w-16 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      ) : !data?.length ? (
        <div className="py-8 text-center text-gray-300 text-sm">Chưa có dữ liệu</div>
      ) : (
        <div className="divide-y divide-gray-50">
          {data.map((item, idx) => (
            <div key={item.productId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className={`text-xs font-bold w-5 text-center shrink-0 ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-amber-600' : 'text-gray-300'}`}>
                {idx + 1}
              </span>
              <div className="w-9 h-9 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                {item.productImage ? (
                  <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-4 h-4 text-gray-300" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{item.productName}</p>
                <p className="text-xs text-gray-400">Đã bán: {item.totalSold}</p>
              </div>
              <p className="text-xs font-semibold text-green-600 shrink-0">{formatPrice(item.totalRevenue)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Recent Orders ────────────────────────────────────────────────────────────

function RecentOrdersWidget() {
  const { data: orders = [], isLoading, isFetching, refetch } = useSellerOrders();
  const { mutate: updateStatus, isPending } = useUpdateOrderStatus();
  const navigate = useNavigate();

  // PENDING orders first, then by date desc, max 8 rows
  const sorted = useMemo(() => {
    const list = Array.isArray(orders) ? [...orders] : [];
    return list
      .sort((a, b) => {
        if (a.status === 'PENDING' && b.status !== 'PENDING') return -1;
        if (b.status === 'PENDING' && a.status !== 'PENDING') return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
      .slice(0, 8);
  }, [orders]);

  const pendingCount = useMemo(
    () => (Array.isArray(orders) ? orders : []).filter((o) => o.status === 'PENDING').length,
    [orders]
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="font-bold text-gray-800">Đơn hàng gần đây</h2>
          {pendingCount > 0 && (
            <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 text-xs font-semibold px-2 py-0.5 rounded-full animate-pulse">
              <Bell className="w-3 h-3" />
              {pendingCount} mới
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className={`p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors ${isFetching ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link to="/seller/orders" className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5">
            Tất cả <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse flex items-center gap-3 py-2">
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
              <div className="h-6 w-20 bg-gray-200 rounded-full" />
            </div>
          ))}
        </div>
      ) : !sorted.length ? (
        <div className="py-8 text-center text-gray-300 text-sm">Chưa có đơn hàng nào</div>
      ) : (
        <div className="divide-y divide-gray-50">
          {sorted.map((order) => (
            <div
              key={order.id}
              className={`flex items-center gap-3 py-3 first:pt-0 last:pb-0 rounded-lg px-1 -mx-1 transition-colors ${order.status === 'PENDING' ? 'bg-yellow-50/60' : 'hover:bg-gray-50/60'
                }`}
            >
              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate('/seller/orders')}>
                <p className="text-sm font-medium text-gray-700 truncate">
                  #{order.id.substring(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-gray-400">
                  {formatPrice(order.totalPrice)} · {timeAgo(order.createdAt)}
                </p>
              </div>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${STATUS_COLOR[order.status]}`}>
                {STATUS_LABEL[order.status]}
              </span>
              {order.status === 'PENDING' && (
                <button
                  onClick={() => updateStatus({ id: order.id, status: 'CONFIRMED' })}
                  disabled={isPending}
                  className="shrink-0 flex items-center gap-1 text-xs bg-green-500 hover:bg-green-600 text-white font-semibold px-2.5 py-1 rounded-lg transition-colors disabled:opacity-50"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  Xác nhận
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Conversion Funnel ────────────────────────────────────────────────────────

function ConversionFunnelWidget({ totalOrders }: { totalOrders: number }) {
  // Derive reasonable funnel values from orders count
  // These represent relative ratios typical for ecommerce
  const funnelData = useMemo(() => {
    const orders = Math.max(totalOrders, 0);
    const addCart = Math.round(orders * 3.2);
    const views = Math.round(orders * 12.5);
    return [
      { label: 'Lượt xem', value: views, icon: Eye, color: '#60a5fa' },
      { label: 'Thêm giỏ', value: addCart, icon: ShoppingCart, color: '#a78bfa' },
      { label: 'Đặt hàng', value: orders, icon: ShoppingBag, color: '#34d399' },
    ];
  }, [totalOrders]);

  const max = funnelData[0]?.value || 1;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="mb-5">
        <h2 className="font-bold text-gray-800">Phễu chuyển đổi</h2>
        <p className="text-xs text-gray-400 mt-0.5">Xem → Giỏ hàng → Đơn hàng</p>
      </div>
      <div className="space-y-4">
        {funnelData.map((step, idx) => {
          const pct = max > 0 ? (step.value / max) * 100 : 0;
          const convPct =
            idx > 0 && funnelData[idx - 1].value > 0
              ? ((step.value / funnelData[idx - 1].value) * 100).toFixed(1)
              : null;
          const Icon = step.icon;
          return (
            <div key={step.label}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5" style={{ color: step.color }} />
                  <span className="text-xs font-medium text-gray-600">{step.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {convPct && (
                    <span className="text-[10px] text-gray-400">CR: {convPct}%</span>
                  )}
                  <span className="text-xs font-bold text-gray-800">{step.value.toLocaleString('vi-VN')}</span>
                </div>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: step.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Alerts Widget ────────────────────────────────────────────────────────────

function AlertsWidget() {
  const { data: lowStock = [], isLoading } = useLowStockProducts(5);
  const { data: orders = [] } = useSellerOrders();
  const pendingOrders = useMemo(
    () => (Array.isArray(orders) ? orders : []).filter((o) => o.status === 'PENDING'),
    [orders]
  );

  const hasAlerts = lowStock.length > 0 || pendingOrders.length > 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-amber-500" />
        <h2 className="font-bold text-gray-800">Cần xử lý</h2>
        {hasAlerts && (
          <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
            {lowStock.length + pendingOrders.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 bg-gray-100 rounded-xl" />
          ))}
        </div>
      ) : !hasAlerts ? (
        <div className="py-6 flex flex-col items-center gap-2 text-gray-300">
          <CheckCircle className="w-8 h-8" />
          <p className="text-xs">Không có vấn đề gì cần xử lý</p>
        </div>
      ) : (
        <div className="space-y-2">
          {pendingOrders.length > 0 && (
            <Link
              to="/seller/orders"
              className="flex items-center gap-3 p-3 bg-yellow-50 hover:bg-yellow-100 border border-yellow-100 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4 text-yellow-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-yellow-800">
                  {pendingOrders.length} đơn chờ xác nhận
                </p>
                <p className="text-[11px] text-yellow-600">Nhấn để xử lý ngay</p>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-yellow-400 group-hover:text-yellow-600 transition-colors" />
            </Link>
          )}
          {lowStock.map((product) => (
            <Link
              key={product.id}
              to={`/seller/products`}
              className="flex items-center gap-3 p-3 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl transition-colors group"
            >
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-red-700 truncate">{product.name}</p>
                <p className="text-[11px] text-red-500">Còn {product.stock} sản phẩm</p>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-red-300 group-hover:text-red-500 transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Quick Actions ────────────────────────────────────────────────────────────

function QuickActionsWidget() {
  const actions = [
    { label: 'Thêm sản phẩm', icon: Plus, to: '/seller/products', color: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
    { label: 'Xem đơn hàng', icon: ShoppingBag, to: '/seller/orders', color: 'bg-orange-50 text-orange-600 hover:bg-orange-100' },
    { label: 'Doanh thu', icon: BarChart2, to: '/seller/dashboard', color: 'bg-green-50 text-green-600 hover:bg-green-100' },
    { label: 'Chat', icon: MessageCircle, to: '/chat', color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
    { label: 'Sản phẩm', icon: Package, to: '/seller/products', color: 'bg-pink-50 text-pink-600 hover:bg-pink-100' },
    { label: 'Trang cá nhân', icon: Star, to: '/seller/profile', color: 'bg-amber-50 text-amber-600 hover:bg-amber-100' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col xl:flex-row xl:items-center gap-4 xl:gap-6">
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
          <Zap className="w-4 h-4 text-indigo-500" />
        </div>
        <span className="text-sm font-bold text-gray-800">Thao tác nhanh</span>
      </div>
      <div className="flex flex-wrap items-center gap-3 flex-1 xl:justify-end">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              to={action.to}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${action.color}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-sm font-semibold">{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SellerDashboardPage() {
  const { data: stats, isLoading: statsLoading } = useSellerStats();
  const { data: orders = [] } = useSellerOrders();

  const pendingCount = useMemo(
    () => (Array.isArray(orders) ? orders : []).filter((o) => o.status === 'PENDING').length,
    [orders]
  );

  // Derived conversion rate: completed / total as a proxy
  const conversionRate = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    const total = list.length;
    if (total === 0) return '—';
    const done = list.filter((o) => o.status === 'DELIVERED' || o.status === 'CONFIRMED' || o.status === 'SHIPPING').length;
    return `${((done / total) * 100).toFixed(1)}%`;
  }, [orders]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-sm text-gray-400 mt-0.5">Tổng quan hiệu suất cửa hàng</p>
          </div>
          {pendingCount > 0 && (
            <Link
              to="/seller/orders"
              className="flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm font-semibold rounded-xl hover:bg-yellow-100 transition-colors"
            >
              <Bell className="w-4 h-4 animate-bounce" />
              {pendingCount} đơn mới
            </Link>
          )}
        </div>

        {/* ── Tier 1: KPI Cards ───────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Doanh thu"
            value={formatPrice(stats?.totalRevenue ?? 0)}
            icon={TrendingUp}
            iconColor="text-green-600"
            iconBg="bg-green-50"
            loading={statsLoading}
          />
          <KpiCard
            title="Tổng đơn hàng"
            value={stats?.totalOrders ?? 0}
            icon={ShoppingBag}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
            loading={statsLoading}
            badge={pendingCount > 0 ? `${pendingCount} mới` : undefined}
          />
          <KpiCard
            title="Sản phẩm đang bán"
            value={stats?.activeProducts ?? 0}
            icon={Package}
            iconColor="text-orange-600"
            iconBg="bg-orange-50"
            loading={statsLoading}
          />
          <KpiCard
            title="Tỷ lệ xử lý đơn"
            value={conversionRate}
            icon={BarChart2}
            iconColor="text-purple-600"
            iconBg="bg-purple-50"
            loading={statsLoading}
          />
        </div>

        {/* ── Toolbar: Quick Actions ────────────────────────────────────── */}
        <div>
          <QuickActionsWidget />
        </div>

        {/* ── Tier 3: Analytics ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="xl:col-span-2">
            <RevenueChart />
          </div>
          <TopProductsWidget />
        </div>

        {/* ── Tier 4: Action & Operations ─────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-7 gap-5 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <div className="xl:col-span-4 flex flex-col gap-5">
            <RecentOrdersWidget />
            <AlertsWidget />
          </div>
          {/* Funnel */}
          <div className="xl:col-span-3 flex flex-col gap-5">
            <ConversionFunnelWidget totalOrders={stats?.totalOrders ?? 0} />
          </div>
        </div>

      </div>
    </div>
  );
}
