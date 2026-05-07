import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogin } from '../hooks/useAuth';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import bannerBg from '@/assets/banner-log.jpg';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu ít nhất 6 ký tự'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location })?.from?.pathname;
  const { mutate: login, isPending } = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (new URLSearchParams(location.search).get('banned') === '1') {
      toast.error('Tài khoản của bạn đã bị khóa bởi quản trị viên. Vui lòng liên hệ support nếu có thắc mắc.');
    }
  }, []);

  const onSubmit = (data: LoginForm) => {
    login(data, {
      onSuccess: (res) => {
        toast.success('Đăng nhập thành công');
        const role = res?.user?.role;
        if (role === 'SELLER') navigate(from || '/seller', { replace: true });
        else if (role === 'ADMIN') navigate(from || '/admin', { replace: true });
        else navigate(from || '/', { replace: true });
      },
      onError: (error) => {
        const errCode = (error as any)?.response?.data?.error;
        if (errCode === 'ACCOUNT_BANNED') {
          toast.error('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ.');
        } else if (errCode === 'EMAIL_NOT_VERIFIED') {
          toast.warning('Email chưa được xác thực. Vui lòng kiểm tra hộp thư.');
          navigate('/verify-email', { state: { email: data.email } });
        } else {
          toast.error('Email hoặc mật khẩu không hợp lệ');
        }
      },
    });
  };

  return (
    <div
      className="relative flex min-h-screen w-full items-center justify-end overflow-hidden bg-cover bg-center px-6 md:px-16 lg:px-24"
      style={{ backgroundImage: `url(${bannerBg})`, backgroundSize: '85%' }}
    >
      {/* Overlay nhẹ để chữ banner dễ đọc */}
      <div className="absolute inset-0 bg-white/10" />

      {/* Form card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/30 bg-white/70 p-8 shadow-2xl backdrop-blur-md">
        <h2 className="mb-1 text-center text-2xl font-bold text-gray-900">Đăng Nhập</h2>
        <p className="mb-6 text-center text-sm text-gray-500">Chào mừng bạn quay lại ZORA!</p>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Email</label>
            <input
              {...register('email')}
              type="email"
              placeholder="example@domain.com"
              className="w-full rounded-xl border border-gray-200 bg-white/80 px-4 py-2.5 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/30 transition-all"
            />
            {errors.email && <span className="mt-1 block text-xs text-red-500">{errors.email.message}</span>}
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Mật khẩu</label>
            <div className="relative">
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="w-full rounded-xl border border-gray-200 bg-white/80 px-4 py-2.5 pr-11 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/30 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <span className="mt-1 block text-xs text-red-500">{errors.password.message}</span>}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 w-full rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 hover:bg-orange-600 disabled:opacity-50 transition-all"
          >
            {isPending ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <Link to="/forgot-password" className="text-gray-500 hover:text-orange-500 transition-colors">
            Quên mật khẩu?
          </Link>
          <span className="text-gray-400">|</span>
          <span className="text-gray-600">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="font-semibold text-orange-500 hover:underline">
              Đăng ký ngay
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
