import React, { useState } from 'react';
import { X, Forward, Search } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import type { Conversation, Message } from '../types';

interface Props {
  message: Message;
  conversations: Conversation[];
  currentConversationId: string;
  profileCache: Record<string, { id: string; fullName?: string; avatarUrl?: string }>;
  isSeller: boolean;
  onForward: (targetConversationId: string, message: Message) => void;
  onClose: () => void;
}

const ForwardModal: React.FC<Props> = ({
  message,
  conversations,
  currentConversationId,
  profileCache,
  isSeller,
  onForward,
  onClose,
}) => {
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const targets = conversations.filter((c) => c.id !== currentConversationId);

  const filtered = targets.filter((conv) => {
    if (!search.trim()) return true;
    let otherId = conv.participants?.find((id) => id !== user?.id);
    if (!otherId) {
      otherId = conv.userId === user?.id ? conv.sellerId : conv.userId;
    }
    const name = (otherId ? profileCache[otherId]?.fullName : undefined) ?? '';
    return name.toLowerCase().includes(search.toLowerCase());
  });

  const handleSend = async () => {
    if (!selected || sending) return;
    setSending(true);
    try {
      await onForward(selected, message);
      onClose();
    } finally {
      setSending(false);
    }
  };

  const previewText = () => {
    if (message.recalled) return 'Tin nhắn đã thu hồi';
    switch (message.type) {
      case 'IMAGE': return '📷 Hình ảnh';
      case 'VIDEO': return '🎥 Video';
      case 'PDF':   return '📄 Tài liệu PDF';
      case 'INVOICE': return '🧾 Hoá đơn';
      case 'PRODUCT': return '🛍️ Sản phẩm';
      case 'VOUCHER': return '🎟️ Voucher';
      default: return message.content.slice(0, 60);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Forward className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold text-gray-900">Chuyển tiếp tin nhắn</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message preview */}
        <div className="mx-5 mt-3 mb-2 px-3 py-2 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-xs text-gray-400 mb-0.5">Nội dung chuyển tiếp</p>
          <p className="text-sm text-gray-700 line-clamp-2">{previewText()}</p>
        </div>

        {/* Search */}
        <div className="px-5 py-2">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-3 py-2">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Tìm cuộc trò chuyện..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Conversation list */}
        <div className="overflow-y-auto max-h-64 px-5 pb-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Không có cuộc trò chuyện nào khác</p>
          ) : (
            filtered.map((conv) => {
              let otherId = conv.participants?.find((id) => id !== user?.id);
              if (!otherId) {
                otherId = conv.userId === user?.id ? conv.sellerId : conv.userId;
              }
              const profile = otherId ? profileCache[otherId] : undefined;
              const name = profile?.fullName ?? (isSeller ? 'Người mua' : 'Người bán');
              const isSelected = selected === conv.id;

              return (
                <button
                  key={conv.id}
                  onClick={() => setSelected(isSelected ? null : conv.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-colors ${
                    isSelected ? 'bg-orange-50 border border-orange-200' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600 overflow-hidden shrink-0">
                    {profile?.avatarUrl ? (
                      <img src={profile.avatarUrl} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className={`text-sm font-medium truncate ${isSelected ? 'text-orange-600' : 'text-gray-800'}`}>{name}</p>
                    {conv.lastMessage && (
                      <p className="text-xs text-gray-400 truncate">{conv.lastMessage}</p>
                    )}
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Huỷ
          </button>
          <button
            onClick={handleSend}
            disabled={!selected || sending}
            className="flex-1 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Forward className="w-4 h-4" />
            {sending ? 'Đang gửi...' : 'Chuyển tiếp'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForwardModal;
