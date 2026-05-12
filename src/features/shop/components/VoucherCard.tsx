import { Bookmark, BookmarkCheck } from 'lucide-react';
import type { Voucher } from '../types';
import { formatPrice } from '@/utils/format';

interface Props {
  voucher: Voucher;
  onSave?: () => void;
  onUnsave?: () => void;
  loading?: boolean;
}

export default function VoucherCard({ voucher, onSave, onUnsave, loading }: Props) {
  const isPercent = voucher.discountType === 'PERCENT';
  const headline = isPercent
    ? `Giảm ${voucher.discountValue}%`
    : `Giảm ${formatPrice(voucher.discountValue)}`;
  const used = voucher.usageLimit ? Math.round((voucher.usedCount / voucher.usageLimit) * 100) : 0;

  return (
    <div className="relative flex min-w-[280px] overflow-hidden rounded-lg border border-primary/30 bg-primary/5">
      <div className="flex w-1/3 flex-col items-center justify-center bg-primary/10 p-3">
        <div className="text-xs uppercase tracking-wider text-primary">Voucher</div>
        <div className="mt-1 text-center text-lg font-bold text-primary">{headline}</div>
      </div>
      <div className="absolute left-[33.33%] top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="text-xs font-medium text-secondary line-clamp-2">
          {voucher.title || `Đơn tối thiểu ${formatPrice(voucher.minOrderAmount || 0)}`}
        </div>
        {voucher.minOrderAmount > 0 && voucher.title && (
          <div className="text-[11px] text-gray-500">Đơn tối thiểu {formatPrice(voucher.minOrderAmount)}</div>
        )}
        {voucher.usageLimit ? (
          <div className="mt-1">
            <div className="h-1 w-full overflow-hidden rounded-full bg-gray-200">
              <div className="h-full bg-orange-400" style={{ width: `${used}%` }} />
            </div>
            <div className="mt-0.5 text-[10px] text-gray-500">Đã dùng {used}%</div>
          </div>
        ) : null}
        {voucher.expiresAt && (
          <div className="text-[10px] text-gray-400">
            HSD: {new Date(voucher.expiresAt).toLocaleDateString('vi-VN')}
          </div>
        )}
        <div className="mt-auto flex items-center justify-end">
          {voucher.saved ? (
            <button
              onClick={onUnsave}
              disabled={loading}
              className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"
            >
              <BookmarkCheck className="h-4 w-4" /> Đã lưu
            </button>
          ) : (
            <button
              onClick={onSave}
              disabled={loading}
              className="flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary/90 disabled:opacity-50"
            >
              <Bookmark className="h-3.5 w-3.5" /> Lưu
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
