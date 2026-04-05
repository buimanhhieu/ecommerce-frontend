import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRegister } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const registerSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu ít nhất 6 ký tự'),
  confirmPassword: z.string().min(6, 'Mật khẩu xác nhận ít nhất 6 ký tự'),
  firstName: z.string().min(1, 'Họ không được để trống'),
  lastName: z.string().min(1, 'Tên không được để trống'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { mutate: registerUser, isPending } = useRegister();

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterForm) => {
    registerUser({
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
    }, {
      onSuccess: () => {
        toast.success('Đăng ký thành công! Vui lòng xác thực email.');
        navigate('/verify-email');
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || 'Lỗi đăng ký');
      }
    });
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg border p-6 shadow-sm">
        <h2 className="mb-6 text-center text-2xl font-bold">Đăng Ký</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium">Họ</label>
              <input 
                {...register('firstName')}
                className="w-full rounded border px-3 py-2"
              />
              {errors.firstName && <span className="text-sm text-red-500">{errors.firstName.message}</span>}
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium">Tên</label>
              <input 
                {...register('lastName')}
                className="w-full rounded border px-3 py-2"
              />
              {errors.lastName && <span className="text-sm text-red-500">{errors.lastName.message}</span>}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input 
              {...register('email')}
              className="w-full rounded border px-3 py-2"
            />
            {errors.email && <span className="text-sm text-red-500">{errors.email.message}</span>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Mật khẩu</label>
            <input 
              {...register('password')}
              type="password"
              className="w-full rounded border px-3 py-2"
            />
            {errors.password && <span className="text-sm text-red-500">{errors.password.message}</span>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Xác nhận mật khẩu</label>
            <input 
              {...register('confirmPassword')}
              type="password"
              className="w-full rounded border px-3 py-2"
            />
            {errors.confirmPassword && <span className="text-sm text-red-500">{errors.confirmPassword.message}</span>}
          </div>
          <button 
            type="submit" 
            disabled={isPending}
            className="mt-2 w-full rounded bg-primary py-2 text-primary-foreground disabled:opacity-50"
          >
            {isPending ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm">
          Đã có tài khoản? <Link to="/login" className="text-primary hover:underline">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}
