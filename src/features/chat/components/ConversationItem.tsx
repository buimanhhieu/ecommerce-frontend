import React from 'react';
import type { Conversation } from '../types';
import { MessageCircle } from 'lucide-react';

interface Props {
  conversation: Conversation;
  isActive: boolean;
  currentUserId: string;
  onClick: () => void;
}

const ConversationItem: React.FC<Props> = ({ conversation, isActive, onClick }) => {
  const otherParticipant = conversation.participants?.find((p) => p !== undefined) ?? 'Unknown';
  const initial = (otherParticipant.charAt(0) ?? '?').toUpperCase();

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group ${
        isActive
          ? 'bg-orange-50 border border-orange-100 shadow-sm'
          : 'hover:bg-gray-50 border border-transparent'
      }`}
      aria-label={`Cuộc trò chuyện với ${otherParticipant}`}
    >
      {/* Avatar */}
      <div
        className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
          isActive ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'
        }`}
      >
        {initial}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center gap-2">
          <p className={`text-sm font-semibold truncate ${isActive ? 'text-orange-600' : 'text-gray-800'}`}>
            {otherParticipant.length > 20 ? `${otherParticipant.slice(0, 8)}...${otherParticipant.slice(-6)}` : otherParticipant}
          </p>
          {(conversation.unreadCount ?? 0) > 0 && (
            <span className="shrink-0 h-5 w-5 rounded-full bg-orange-500 text-white text-[10px] flex items-center justify-center font-bold">
              {(conversation.unreadCount ?? 0) > 9 ? '9+' : conversation.unreadCount}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-400 truncate mt-0.5">
          {conversation.lastMessage ?? (
            <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> Bắt đầu cuộc trò chuyện</span>
          )}
        </p>
      </div>
    </button>
  );
};

export default React.memo(ConversationItem);
