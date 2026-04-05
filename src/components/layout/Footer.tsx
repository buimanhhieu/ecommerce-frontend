import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full border-t border-border bg-background py-10 md:py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 lg:gap-16">
          <div className="space-y-4">
            <h4 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">E-Shop</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Trải nghiệm mua sắm tuyệt vời nhất, đem lại giá trị và chất lượng hàng đầu. Chúng tôi luôn đồng hành cùng bạn.
            </p>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">Về Chúng Tôi</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="#" className="hover:text-primary transition-colors">Giới thiệu</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Tuyển dụng</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Chính sách bảo mật</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Điều khoản dịch vụ</Link></li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">Hỗ Trợ</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="#" className="hover:text-primary transition-colors">Trung tâm trợ giúp</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Hướng dẫn mua hàng</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Câu hỏi thường gặp</Link></li>
              <li><Link to="#" className="hover:text-primary transition-colors">Quy định đổi trả</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">Liên Hệ</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Email: support@eshop.com</li>
              <li>SĐT: 1900 1234</li>
              <li>Địa chỉ: 123 Nguyễn Văn Cừ, Quận 5, TP.HCM</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 flex flex-col items-center justify-between border-t border-border pt-8 sm:flex-row text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} E-Shop Platform. Bảo lưu mọi quyền.</p>
          <div className="mt-4 flex space-x-4 sm:mt-0">
            <Link to="#" className="hover:text-primary transition-colors">Facebook</Link>
            <Link to="#" className="hover:text-primary transition-colors">Twitter</Link>
            <Link to="#" className="hover:text-primary transition-colors">Instagram</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
