import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useState } from 'react';

const verifySchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  otp: z.string().length(6, 'Mã OTP phải gồm 6 ký tự'),
});

type VerifyForm = z.infer<typeof verifySchema>;

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<VerifyForm>({
    resolver: zodResolver(verifySchema),
  });

  const onSubmit = async (data: VerifyForm) => {
    try {
      setIsPending(true);
      await authService.verifyEmail(data.email, data.otp);
      toast.success('Xác thực email thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi xác thực email');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg border p-6 shadow-sm">
        <h2 className="mb-6 text-center text-2xl font-bold">Xác Thực Email</h2>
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
            <label className="mb-1 block text-sm font-medium">Mã OTP</label>
            <input 
              {...register('otp')}
              className="w-full rounded border px-3 py-2"
              placeholder="123456"
            />
            {errors.otp && <span className="text-sm text-red-500">{errors.otp.message}</span>}
          </div>
          <button 
            type="submit" 
            disabled={isPending}
            className="mt-2 w-full rounded bg-primary py-2 text-primary-foreground disabled:opacity-50"
          >
            {isPending ? 'Đang xử lý...' : 'Xác thực'}
          </button>
        </form>
      </div>
    </div>
  );
}
