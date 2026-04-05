import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogin } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu ít nhất 6 ký tự'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { mutate: login, isPending } = useLogin();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginForm) => {
    login(data, {
      onSuccess: () => {
        toast.success('Đăng nhập thành công');
        navigate('/');
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || 'Lỗi đăng nhập');
      }
    });
  };

  return (
    <div className="flex h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg border p-6 shadow-sm">
        <h2 className="mb-6 text-center text-2xl font-bold">Đăng Nhập</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input 
              {...register('email')}
              className="w-full rounded border px-3 py-2"
              placeholder="example@domain.com"
            />
            {errors.email && <span className="text-sm text-red-500">{errors.email.message}</span>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Mật khẩu</label>
            <input 
              {...register('password')}
              type="password"
              className="w-full rounded border px-3 py-2"
              placeholder="••••••••"
            />
            {errors.password && <span className="text-sm text-red-500">{errors.password.message}</span>}
          </div>
          <button 
            type="submit" 
            disabled={isPending}
            className="mt-2 w-full rounded bg-primary py-2 text-primary-foreground disabled:opacity-50"
          >
            {isPending ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm">
          Chưa có tài khoản? <Link to="/register" className="text-primary hover:underline">Đăng ký</Link>
        </p>
      </div>
    </div>
  );
}
