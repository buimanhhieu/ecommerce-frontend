import { useState } from 'react';
import { ShoppingCart, User as UserIcon, Menu, Search, LogOut, Package } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useCart } from '@/features/cart/hooks/useCart';
import { useLogout } from '@/features/auth/hooks/useAuth';

export default function Header() {
  const { isAuthenticated, user } = useAuthStore();
  const items = useCartStore((state) => state.items);
  const { data: serverCart } = useCart();
  const { mutate: logout } = useLogout();
  const navigate = useNavigate();

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const { scrollY } = useScroll();
  const headerHeight = useTransform(scrollY, [0, 100], ["80px", "64px"]);
  const headerBg = useTransform(scrollY, [0, 100], ["rgba(255, 255, 255, 1)", "rgba(255, 255, 255, 0.85)"]);
  const headerShadow = useTransform(scrollY, [0, 100], ["none", "0 4px 20px -2px rgba(0, 0, 0, 0.05)"]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartItemCount = isAuthenticated && serverCart?.data?.items
    ? serverCart.data.items.reduce((sum, item) => sum + item.quantity, 0)
    : items.reduce((sum, item) => sum + item.quantity, 0);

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

        {/* Middle: Minimalist Search */}
        <div className="hidden flex-1 items-center justify-center px-8 md:flex">
          <div className="relative flex items-center justify-center">
            {isSearchOpen ? (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 300, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="relative"
              >
                <input 
                  type="text" 
                  autoFocus
                  onBlur={() => setIsSearchOpen(false)}
                  placeholder="Tìm kiếm..." 
                  className="h-10 w-full border-b border-secondary/20 bg-transparent pr-8 text-sm text-secondary placeholder:text-secondary/40 focus:border-primary focus:outline-none transition-colors"
                />
                <Search className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary/40" />
              </motion.div>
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
        <div className="flex items-center gap-6">
          <Link to="/cart" className="relative p-2 text-secondary/80 hover:text-primary transition-colors group">
            <ShoppingCart className="h-5 w-5 stroke-[1.5]" />
            {cartItemCount > 0 && (
              <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-sm transition-transform group-hover:scale-110">
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="group relative flex items-center">
              <button className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary/5 text-secondary transition-colors hover:bg-secondary/10">
                <UserIcon className="h-4 w-4 stroke-[1.5]" />
              </button>
              {/* Dropdown menu */}
              <div className="absolute right-0 top-full mt-2 hidden w-48 flex-col rounded-xl border border-gray-100 bg-white p-2 shadow-minimal group-hover:flex animate-in fade-in zoom-in-95 duration-200">
                <div className="px-3 py-2 text-xs font-medium text-secondary/60 uppercase tracking-widest border-b border-gray-100 mb-2">
                  {user?.fullName || user?.email?.split('@')[0]}
                </div>
                <Link to="/profile" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors">
                  <UserIcon className="h-4 w-4 stroke-[2]" /> Tài khoản
                </Link>
                {['SELLER', 'ADMIN'].includes(user?.role || '') && (
                  <Link to="/seller/products" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary hover:bg-secondary/5 transition-colors">
                    <Package className="h-4 w-4 stroke-[2]" /> Kênh bán hàng
                  </Link>
                )}
                <button onClick={handleLogout} className="flex mt-1 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                  <LogOut className="h-4 w-4 stroke-[2]" /> Đăng xuất
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden items-center gap-6 sm:flex">
              <Link to="/login" className="text-sm font-semibold tracking-wide text-secondary/80 hover:text-secondary transition-colors">Đăng nhập</Link>
              <Link to="/register" className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold tracking-wide text-white shadow-sm hover:bg-primary/90 hover:shadow-minimal transition-all">
                Đăng ký
              </Link>
            </div>
          )}
        </div>
        
      </div>
    </motion.header>
  );
}
