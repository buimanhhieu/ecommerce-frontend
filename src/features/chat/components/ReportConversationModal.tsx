import { useState, useMemo, useEffect } from 'react';
import { X, Flag, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useReportConversation } from '../hooks/useChat';
import type { Message } from '../types';

interface Props {
  conversationId: string;
  messages: Message[];
  targetMessage: Message;
  onClose: () => void;
}

const REPORT_REASONS = [
  { value: 'SPAM', label: 'Spam' },
  { value: 'SCAM', label: 'Lừa đảo' },
  { value: 'FAKE_PRODUCT', label: 'Sản phẩm giả' },
  { value: 'HARASSMENT', label: 'Quấy rối' },
  { value: 'OTHER', label: 'Khác' },
];

export default function ReportConversationModal({
  conversationId,
  messages,
  targetMessage,
  onClose,
}: Props) {
  const [reason, setReason] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedMessageIds, setSelectedMessageIds] = useState<Set<string>>(new Set());

  const reportMutation = useReportConversation();

  // Initialize selected message when targetMessage changes
  useEffect(() => {
    if (targetMessage?.id) {
      setSelectedMessageIds(new Set([targetMessage.id]));
    }
  }, [targetMessage]);

  const selectableMessages = useMemo(() => {
    // Select recent 20 text messages that are not recalled for evidence selection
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

    try {
      await reportMutation.mutateAsync({
        conversationId,
        reason,
        description,
        evidenceMessageIds: Array.from(selectedMessageIds),
      });
      // Reset form states
      setReason('');
      setDescription('');
      setSelectedMessageIds(new Set());
      // Close modal
      onClose();
    } catch (error) {
      // Errors are handled by mutation onError handler
    }
  };

  const isLoading = reportMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col scale-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-red-500 animate-pulse" />
            <h2 className="font-semibold text-gray-900">Báo cáo tin nhắn</h2>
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
              <div className="flex justify-between items-center mt-1">
                <p className="text-xs text-gray-400">
                  {description.length}/1000
                </p>
                {description.length > 0 && description.length < 10 && (
                  <p className="text-xs text-red-500">
                    Cần thêm {10 - description.length} ký tự
                  </p>
                )}
              </div>
            </div>

            {/* Evidence messages */}
            {selectableMessages.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tin nhắn chứng cứ (tùy chọn)
                </label>
                <div className="space-y-1 max-h-40 overflow-y-auto border border-gray-100 rounded-xl p-2 bg-gray-50">
                  {selectableMessages.map((msg) => (
                    <label
                      key={msg.id}
                      className="flex items-start gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition border border-transparent hover:border-gray-100"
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
                          {msg.content}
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
                    Đã chọn {selectedMessageIds.size} tin nhắn làm bằng chứng
                  </p>
                )}
              </div>
            )}

            {/* Info box */}
            <div className="flex gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700">
                Báo cáo sẽ được kiểm duyệt bởi đội ngũ hỗ trợ của chúng tôi. Vui lòng cung cấp thông tin chi tiết và chính xác.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3 bg-gray-50">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 py-2.5 px-4 border border-gray-200 bg-white rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !reason || description.trim().length < 10}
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
