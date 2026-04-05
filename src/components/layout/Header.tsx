import { ShoppingCart, Bell, User as UserIcon, Menu, Search, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useLogout } from '@/features/auth/hooks/useAuth';

export default function Header() {
  const { user, isAuthenticated } = useAuthStore();
  const { items } = useCartStore();
  const { mutate: logout } = useLogout();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartItemCount = items.length;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm transition-all duration-300">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        
        {/* Left: Logo & Mobile Menu */}
        <div className="flex items-center gap-4">
          <button className="md:hidden p-2 text-foreground/80 hover:text-primary transition-colors">
            <Menu className="h-6 w-6" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              E-Shop
            </span>
          </Link>
        </div>

        {/* Middle: Search Bar (Desktop) */}
        <div className="hidden flex-1 items-center justify-center px-8 md:flex">
          <div className="relative w-full max-w-lg">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Tìm kiếm sản phẩm..." 
              className="h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-4 md:gap-6">
          <Link to="/cart" className="relative p-2 text-foreground/80 hover:text-primary transition-colors">
            <ShoppingCart className="h-6 w-6" />
            {cartItemCount > 0 && (
              <span className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <>
              <button className="relative hidden p-2 text-foreground/80 hover:text-primary transition-colors sm:block">
                <Bell className="h-6 w-6" />
                <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-blue-600 border-2 border-background"></span>
              </button>
              
              <div className="group relative flex items-center">
                <button className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 text-blue-700 ring-2 ring-transparent transition-all group-hover:ring-blue-200">
                  <UserIcon className="h-5 w-5" />
                </button>
                {/* Dropdown menu */}
                <div className="absolute right-0 top-full mt-2 hidden w-48 flex-col rounded-md border border-border bg-popover p-1 shadow-md group-hover:flex animate-accordion-down">
                  <div className="px-3 py-2 text-sm text-foreground/80 border-b border-border mb-1">
                    Xin chào, <span className="font-semibold">{user?.firstName || user?.email?.split('@')[0]}</span>
                  </div>
                  <Link to="/profile" className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground">
                    <UserIcon className="h-4 w-4" /> Tài khoản của tôi
                  </Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors">
                    <LogOut className="h-4 w-4" /> Đăng xuất
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-4 sm:flex">
              <Link to="/login" className="text-sm font-medium hover:text-blue-600 transition-colors">Đăng nhập</Link>
              <Link to="/register" className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors">
                Đăng ký
              </Link>
            </div>
          )}
        </div>
        
      </div>
    </header>
  );
}
