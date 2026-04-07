import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full bg-secondary text-white py-16 md:py-24">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4 lg:gap-20">
          <div className="space-y-6">
            <h4 className="text-2xl font-bold tracking-tight">ZORA</h4>
            <p className="text-sm text-secondary-foreground/70 leading-relaxed max-w-xs">
              Định nghĩa lại trải nghiệm mua sắm với sự tinh tế của sự tối giản.
            </p>
          </div>
          
          <div className="space-y-6">
            <h4 className="text-sm font-semibold uppercase tracking-widest text-secondary-foreground/60">Về Chúng Tôi</h4>
            <ul className="space-y-4 text-sm font-medium text-white/90">
              <li><Link to="#" className="hover:text-primary transition-colors">Giới thiệu</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Cửa hàng</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Tuyển dụng</Link></li>
            </ul>
          </div>
          
          <div className="space-y-6">
            <h4 className="text-sm font-semibold uppercase tracking-widest text-secondary-foreground/60">Hỗ Trợ</h4>
            <ul className="space-y-4 text-sm font-medium text-white/90">
              <li><Link to="#" className="hover:text-primary transition-colors">Trung tâm trợ giúp</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Giao hàng & Đổi trả</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Câu hỏi thường gặp</Link></li>
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-sm font-semibold uppercase tracking-widest text-secondary-foreground/60">Liên Hệ</h4>
            <ul className="space-y-4 text-sm font-medium text-white/90">
              <li>hi@zora.com</li>
              <li>1800 ZORA</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-20 flex flex-col items-center justify-between border-t border-white/10 pt-8 sm:flex-row text-xs text-secondary-foreground/50 font-medium tracking-wide">
          <p>© {new Date().getFullYear()} ZORA. All rights reserved.</p>
          <div className="mt-6 flex space-x-8 sm:mt-0">
            <Link to="#" className="hover:text-white transition-colors">Instagram</Link>
            <Link to="#" className="hover:text-white transition-colors">Twitter</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
