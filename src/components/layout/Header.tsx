import { useState, useRef, useEffect } from 'react';
import { ShoppingCart, User as UserIcon, Menu, Search, LogOut, Package, MessageCircle, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useCart } from '@/features/cart/hooks/useCart';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { useChatStore } from '@/stores/chatStore';
import { useGroupStore } from '@/stores/groupStore';
import { useNotifications } from '@/features/notification/hooks/useNotifications';
import NotificationDropdown from '@/features/notification/components/NotificationDropdown';

export default function Header() {
  const { isAuthenticated, user } = useAuthStore();
  const items = useCartStore((state) => state.items);
  const { data: serverCart } = useCart();
  const { mutate: logout } = useLogout();
  const navigate = useNavigate();

  const totalUnreadChat = useChatStore((s) => s.totalUnreadChat);
  const totalGroupUnread = useGroupStore((s) => s.totalGroupUnread);
  const totalUnread = totalUnreadChat + totalGroupUnread;

  // Fetch notifications (only when authenticated)
  useNotifications(isAuthenticated ? user?.id : undefined);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleMenuEnter = () => {
    if (menuTimeout.current) clearTimeout(menuTimeout.current);
    setIsMenuOpen(true);
  };

  const handleMenuLeave = () => {
    menuTimeout.current = setTimeout(() => setIsMenuOpen(false), 150);
  };

  const { scrollY } = useScroll();
  const headerHeight = useTransform(scrollY, [0, 100], ['80px', '64px']);
  const headerBg = useTransform(scrollY, [0, 100], ['rgba(255, 255, 255, 1)', 'rgba(255, 255, 255, 0.85)']);
  const headerShadow = useTransform(scrollY, [0, 100], ['none', '0 4px 20px -2px rgba(0, 0, 0, 0.05)']);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchValue.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchValue.trim())}`);
      setIsSearchOpen(false);
      setSearchValue('');
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearchSubmit();
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
      setSearchValue('');
    }
  };

  // Focus input when search opens
  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  const cartItemCount =
    isAuthenticated && serverCart?.data?.items
      ? serverCart.data.items.reduce((sum, item) => sum + item.quantity, 0)
      : items.reduce((sum, item) => sum + item.quantity, 0);

  // Only USER can see cart/chat/notifications (not SELLER/ADMIN)
  const isUserRole = !user || user.role === 'USER';

  return (
    <motion.header
      style={{ height: headerHeight, backgroundColor: headerBg, boxShadow: headerShadow }}
      className="sticky top-0 z-50 w-full border-b border-gray-100/50 backdrop-blur-md transition-shadow"
    >
      <div className="container mx-auto h-full px-6 flex items-center justify-between">

        {/* Left: Logo & Mobile Menu */}
        <div className="flex items-center gap-6">
          <button className="md:hidden p-2 text-secondary hover:text-primary transition-colors">
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-tight text-secondary">ZORA</span>
          </Link>
        </div>

        {/* Middle: Search */}
        <div className="hidden flex-1 items-center justify-center px-8 md:flex">
          <div className="relative flex items-center justify-center">
            {isSearchOpen ? (
              <motion.form
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 320, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="relative flex items-center"
                onSubmit={handleSearchSubmit}
              >
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  onBlur={() => {
                    if (!searchValue.trim()) {
                      setIsSearchOpen(false);
                    }
                  }}
                  placeholder="Tìm kiếm sản phẩm..."
                  className="h-10 w-full border-b border-secondary/20 bg-transparent pr-8 text-sm text-secondary placeholder:text-secondary/40 focus:border-primary focus:outline-none transition-colors"
                />
                {searchValue ? (
                  <button
                    type="button"
                    onClick={() => { setSearchValue(''); searchInputRef.current?.focus(); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-secondary/40 hover:text-secondary/60"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <Search className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary/40" />
                )}
              </motion.form>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-secondary/60 hover:text-secondary transition-colors"
              >
                <Search className="h-5 w-5 stroke-[1.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-5">

          {/* Cart — only for USER/guest */}
          {isUserRole && (
            <Link to="/cart" className="relative p-2 text-secondary/80 hover:text-primary transition-colors group">
              <ShoppingCart className="h-5 w-5 stroke-[1.5]" />
              {cartItemCount > 0 && (
                <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-sm transition-transform group-hover:scale-110">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <>
              {/* Chat icon — for USER and SELLER */}
              {(isUserRole || user?.role === 'SELLER') && (
                <Link to="/chat" className="relative p-2 text-secondary/80 hover:text-primary transition-colors">
                  <MessageCircle className="h-5 w-5 stroke-[1.5]" />
                  {totalUnread > 0 && (
                    <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {totalUnread > 99 ? '99+' : totalUnread}
                    </span>
                  )}
                </Link>
              )}

              {/* Notification bell */}
              <NotificationDropdown />

              {/* User menu */}
              <div className="relative flex items-center" onMouseEnter={handleMenuEnter} onMouseLeave={handleMenuLeave}>
                <button className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/5 text-secondary transition-colors hover:bg-secondary/10 overflow-hidden">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="h-4 w-4 stroke-[1.5]" />
                  )}
                </button>
                {isMenuOpen && (
                  <div className="absolute right-0 top-full w-52 flex flex-col rounded-xl border border-gray-100 bg-white p-2 shadow-minimal animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-3 py-2 text-xs font-medium text-secondary/60 uppercase tracking-widest border-b border-gray-100 mb-2">
                      {user?.fullName || user?.email?.split('@')[0]}
                    </div>

                    {/* USER routes */}
                    {user?.role === 'USER' && (
                      <>
                        <Link
                          to="/profile"
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <UserIcon className="h-4 w-4 stroke-[2]" /> Tài khoản
                        </Link>
                        <Link
                          to="/orders"
                          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <Package className="h-4 w-4 stroke-[2]" /> Đơn hàng
                        </Link>
                      </>
                    )}

                    {/* SELLER routes */}
                    {user?.role === 'SELLER' && (
                      <Link
                        to="/seller"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Package className="h-4 w-4 stroke-[2]" /> Kênh bán hàng
                      </Link>
                    )}

                    {/* ADMIN routes */}
                    {user?.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Package className="h-4 w-4 stroke-[2]" /> Quản trị
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex mt-1 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4 stroke-[2]" /> Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-6 sm:flex">
              <Link
                to="/login"
                className="text-sm font-semibold tracking-wide text-secondary/80 hover:text-secondary transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold tracking-wide text-white shadow-sm hover:bg-primary/90 hover:shadow-minimal transition-all"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>

      </div>
    </motion.header>
  );
}
