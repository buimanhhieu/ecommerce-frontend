import React, { useState, useMemo } from 'react';
import { X, Flag, AlertCircle, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { Message } from '../types';

interface Props {
  conversationId: string;
  messages: Message[];
  onReport: (reason: string, description: string, evidenceMessageIds: string[]) => Promise<void>;
  onClose: () => void;
}

const REPORT_REASONS = [
  { value: 'SPAM', label: 'Spam' },
  { value: 'SCAM', label: 'Lừa đảo' },
  { value: 'FAKE_PRODUCT', label: 'Sản phẩm giả' },
  { value: 'HARASSMENT', label: 'Quấy rõi' },
  { value: 'OTHER', label: 'Khác' },
];

export default function ReportConversationModal({
  conversationId,
  messages,
  onReport,
  onClose,
}: Props) {
  const [reason, setReason] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedMessageIds, setSelectedMessageIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const selectableMessages = useMemo(() => {
    return messages.filter((m) => m.type === 'TEXT' && !m.recalled).slice(-20);
  }, [messages]);

  const toggleMessage = (messageId: string) => {
    const newSet = new Set(selectedMessageIds);
    if (newSet.has(messageId)) {
      newSet.delete(messageId);
    } else {
      newSet.add(messageId);
    }
    setSelectedMessageIds(newSet);
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error('Vui lòng chọn lý do báo cáo');
      return;
    }
    if (!description.trim()) {
      toast.error('Vui lòng nhập mô tả');
      return;
    }
    if (description.trim().length < 10) {
      toast.error('Mô tả phải có ít nhất 10 ký tự');
      return;
    }

    setIsLoading(true);
    try {
      await onReport(reason, description, Array.from(selectedMessageIds));
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      setIsLoading(false);
      toast.error(error instanceof Error ? error.message : 'Lỗi khi gửi báo cáo');
    }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-500" />
            </div>
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Báo cáo đã gửi</h3>
          <p className="text-sm text-gray-500">
            Đã gửi báo cáo. Chúng tôi sẽ xem xét trong 24h
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-red-500" />
            <h2 className="font-semibold text-gray-900">Báo cáo cuộc trò chuyện</h2>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1">
          <div className="p-5 space-y-4">
            {/* Reason select */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-500">*</span> Lý do báo cáo
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={isLoading}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">-- Chọn lý do --</option>
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Description textarea */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="text-red-500">*</span> Mô tả chi tiết
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isLoading}
                placeholder="Mô tả lý do báo cáo chi tiết hơn (tối thiểu 10 ký tự)"
                rows={4}
                maxLength={1000}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-gray-400 mt-1">
                {description.length}/1000
              </p>
            </div>

            {/* Evidence messages */}
            {selectableMessages.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tin nhắn chứng cứ (tùy chọn)
                </label>
                <div className="space-y-1 max-h-48 overflow-y-auto border border-gray-100 rounded-xl p-2">
                  {selectableMessages.map((msg) => (
                    <label
                      key={msg.id}
                      className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition"
                    >
                      <input
                        type="checkbox"
                        checked={selectedMessageIds.has(msg.id)}
                        onChange={() => toggleMessage(msg.id)}
                        disabled={isLoading}
                        className="mt-0.5 w-4 h-4 rounded border-gray-300 accent-orange-500 disabled:opacity-50"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {msg.content.slice(0, 80)}
                          {msg.content.length > 80 ? '...' : ''}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {new Date(msg.createdAt).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
                {selectedMessageIds.size > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Đã chọn {selectedMessageIds.size} tin nhắn
                  </p>
                )}
              </div>
            )}

            {/* Info box */}
            <div className="flex gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700">
                Báo cáo sẽ được kiểm duyệt bởi đội ngũ của chúng tôi. Vui lòng cung cấp thông tin chi tiết và chính xác.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !reason || !description}
            className="flex-1 py-2.5 px-4 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-sm font-medium text-white transition flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang gửi...
              </>
            ) : (
              <>
                <Flag className="w-4 h-4" />
                Gửi báo cáo
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
