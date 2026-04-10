import React from 'react';
import type { Conversation } from '../types';
import { MessageCircle } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

interface Props {
  conversation: Conversation;
  isActive: boolean;
  currentUserId: string;
  onClick: () => void;
  otherParticipantName?: string;
  otherParticipantAvatar?: string;
}

const ConversationItem: React.FC<Props> = ({ conversation, isActive, onClick, otherParticipantName, otherParticipantAvatar }) => {
  const user = useAuthStore((s) => s.user);
  const isSeller = user?.role?.toUpperCase() === 'SELLER';
  const fallbackName = isSeller ? 'Người mua' : 'Người bán';
  const displayName = otherParticipantName || fallbackName;
  const initial = displayName.charAt(0).toUpperCase();
  const unread = isSeller ? (conversation.unreadSeller ?? 0) : (conversation.unreadUser ?? 0);

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group ${
        isActive
          ? 'bg-orange-50 border border-orange-100 shadow-sm'
          : 'hover:bg-gray-50 border border-transparent'
      }`}
      aria-label={`Cuộc trò chuyện với ${displayName}`}
    >
      {/* Avatar */}
      <div
        className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 overflow-hidden ${
          isActive ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'
        }`}
      >
        {otherParticipantAvatar ? (
          <img src={otherParticipantAvatar} alt={displayName} className="w-full h-full object-cover" />
        ) : (
          initial
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center gap-2">
          <p className={`text-sm font-semibold truncate ${isActive ? 'text-orange-600' : 'text-gray-800'}`}>
            {displayName}
          </p>
          {unread > 0 && (
            <span className="shrink-0 h-5 w-5 rounded-full bg-orange-500 text-white text-[10px] flex items-center justify-center font-bold">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-400 truncate mt-0.5">
          {conversation.lastMessage || (
            <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> Bắt đầu cuộc trò chuyện</span>
          )}
        </p>
      </div>
    </button>
  );
};

export default React.memo(ConversationItem);
