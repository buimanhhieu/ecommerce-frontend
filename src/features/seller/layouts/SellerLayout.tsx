import { useState } from 'react';
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  MessageCircle,
  User,
  Bell,
  LogOut,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationSocket } from '@/features/notification/hooks/useNotificationSocket';
import { useNotificationStore } from '@/stores/notificationStore';
import { useConversations } from '@/features/chat/hooks/useChat';
import AiChatWidget from '@/features/ai/components/AiChatWidget';

const NAV_ITEMS = [
  { label: 'Tổng quan', icon: LayoutDashboard, to: '/seller' },
  { label: 'Quản lý đơn hàng', icon: ShoppingBag, to: '/seller/orders' },
  { label: 'Quản lý sản phẩm', icon: Package, to: '/seller/products' },
  { label: 'Chat', icon: MessageCircle, to: '/chat' },
  { label: 'Trang cá nhân', icon: User, to: '/seller/profile' },
];

function SocketMounts() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  useNotificationSocket(isAuthenticated ? user?.id : undefined);
  useConversations();
  return null;
}

export default function SellerLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <SocketMounts />

      {/* Sidebar */}
      <aside
        className={`flex flex-col bg-white border-r border-gray-200 transition-all duration-200 shrink-0 ${
          sidebarOpen ? 'w-56' : 'w-14'
        }`}
      >
        {/* Brand */}
        <div className="h-14 flex items-center px-4 border-b border-gray-200 shrink-0">
          {sidebarOpen ? (
            <div className="flex flex-col leading-tight">
              <span className="text-base font-bold text-orange-500 tracking-tight">ZORA</span>
              <span className="text-[10px] text-gray-400 font-medium">Kênh Người Bán</span>
            </div>
          ) : (
            <span className="text-base font-bold text-orange-500 mx-auto">Z</span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {NAV_ITEMS.map(({ label, icon: Icon, to }) => {
            const active = to === '/seller'
              ? location.pathname === '/seller'
              : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                title={!sidebarOpen ? label : undefined}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors relative group ${
                  active
                    ? 'text-orange-500 bg-orange-50'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1 bottom-1 w-[3px] bg-orange-500 rounded-r-full" />
                )}
                <Icon className="w-4 h-4 shrink-0" />
                {sidebarOpen && <span className="truncate">{label}</span>}
                {sidebarOpen && active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-orange-400" />}
              </Link>
            );
          })}
        </nav>

        {/* User / Logout */}
        <div className="border-t border-gray-200 p-3 shrink-0">
          <button
            onClick={handleLogout}
            title={!sidebarOpen ? 'Đăng xuất' : undefined}
            className="flex items-center gap-3 w-full px-2 py-2 rounded-lg text-sm text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top header */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <Link
              to="/seller"
              className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Avatar + Name */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-orange-500" />
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:block truncate max-w-[120px]">
                {user?.fullName || user?.email}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <AiChatWidget />
      <Toaster position="top-right" richColors />
    </div>
  );
}
