import { useState } from 'react';
import { Pin, RotateCcw, Trash2, SmilePlus, Reply, MoreHorizontal, Phone, Video, PhoneMissed } from 'lucide-react';
import type { GroupMessage, GroupMember } from '../types/group';

function formatCallDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '';
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function GroupCallCard({ content, isOwn }: { content: string; isOwn: boolean }) {
  let data: { callType?: string; status?: string; duration?: number; groupName?: string } | null = null;
  try { data = JSON.parse(content); } catch { return null; }
  if (!data) return null;

  const isVideo = data.callType === 'video';
  const isMissed = data.status === 'missed';
  const Icon = isMissed ? PhoneMissed : isVideo ? Video : Phone;
  const label = isMissed
    ? (isVideo ? 'Cuộc gọi video nhóm nhỡ' : 'Cuộc gọi thoại nhóm nhỡ')
    : (isVideo ? 'Cuộc gọi video nhóm' : 'Cuộc gọi thoại nhóm');

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-sm min-w-[220px] ${
      isOwn ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-100 text-gray-800'
    }`}>
      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
        isMissed ? 'bg-red-100 text-red-500' : isVideo ? 'bg-orange-100 text-orange-500' : 'bg-green-100 text-green-600'
      }`}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className={`text-sm font-medium ${isMissed ? 'text-red-400' : isOwn ? 'text-white' : 'text-gray-800'}`}>
          {label}
        </p>
        <p className={`text-xs mt-0.5 ${isOwn ? 'text-gray-400' : 'text-gray-500'}`}>
          {isMissed ? 'Không có người tham gia' : formatCallDuration(data.duration ?? 0)}
        </p>
      </div>
    </div>
  );
}

const EMOJI_LIST = ['👍', '❤️', '😂', '😮', '😢', '😡'];

interface Props {
  message: GroupMessage;
  isOwn: boolean;
  senderName: string;
  senderAvatar?: string;
  members: GroupMember[];
  currentUserId: string;
  myRole?: string;
  onReaction: (messageId: string, emoji: string) => void;
  onRecall: (messageId: string) => void;
  onDelete: (messageId: string) => void;
  onPin: (messageId: string) => void;
  onUnpin: (messageId: string) => void;
  onReply: (message: GroupMessage) => void;
}

function formatTime(ts: string) {
  return new Date(ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function renderContent(msg: GroupMessage, members: GroupMember[], isOwn: boolean) {
  if (msg.recalled) {
    return <span className="text-xs text-gray-400 italic">Tin nhắn đã thu hồi</span>;
  }

  switch (msg.type) {
    case 'IMAGE':
      return (
        <img
          src={msg.content}
          alt="img"
          className="max-w-xs rounded-lg cursor-pointer"
          onClick={() => window.open(msg.content, '_blank')}
        />
      );
    case 'VIDEO':
      return <video src={msg.content} controls className="max-w-xs rounded-lg" />;
    case 'AUDIO':
      return <audio src={msg.content} controls className="w-56" />;
    case 'PDF':
      return (
        <a href={msg.content} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-blue-600 underline text-sm">
          📄 Xem file PDF
        </a>
      );
    case 'POLL':
      return <span className="text-xs text-gray-500 italic">📊 Bình chọn</span>;
    case 'REMINDER':
      return <span className="text-xs text-gray-500 italic">🔔 Nhắc hẹn</span>;
    case 'CALL':
      return <GroupCallCard content={msg.content} isOwn={isOwn} />;
    case 'SYSTEM':
      return <span className="text-xs text-gray-400 italic">{msg.content}</span>;
    default: {
      // Parse @mentions
      if (!msg.mentions?.length) return <span className="whitespace-pre-wrap break-words">{msg.content}</span>;
      const mentionIds = new Set(msg.mentions);
      const memberMap = Object.fromEntries(members.map((m) => [m.userId, m.nickname || m.userId]));
      const parts = msg.content.split(/(@\S+)/g);
      return (
        <span className="whitespace-pre-wrap break-words">
          {parts.map((part, i) => {
            const uid = part.startsWith('@') ? part.slice(1) : null;
            if (uid && mentionIds.has(uid)) {
              return <span key={i} className="text-orange-500 font-semibold">@{memberMap[uid] || uid}</span>;
            }
            return part;
          })}
        </span>
      );
    }
  }
}

export default function GroupMessageBubble({
  message,
  isOwn,
  senderName,
  senderAvatar,
  members,
  currentUserId,
  myRole,
  onReaction,
  onRecall,
  onDelete,
  onPin,
  onUnpin,
  onReply,
}: Props) {
  const [showEmoji, setShowEmoji] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const canManage = myRole === 'OWNER' || myRole === 'DEPUTY';
  const canRecall = isOwn || canManage;

  const totalReactions = Object.values(message.reactions || {}).flat().length;
  const myReactions = new Set(
    Object.entries(message.reactions || {})
      .filter(([, users]) => users.includes(currentUserId))
      .map(([emoji]) => emoji)
  );

  return (
    <div className={`flex items-end gap-2 mb-2 group ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar — only for others */}
      {!isOwn && (
        <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0 overflow-hidden">
          {senderAvatar
            ? <img src={senderAvatar} alt={senderName} className="w-full h-full object-cover" />
            : senderName.charAt(0).toUpperCase()}
        </div>
      )}

      <div className={`flex flex-col max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
        {/* Sender name */}
        {!isOwn && (
          <span className="text-[11px] text-gray-400 mb-0.5 ml-1">{senderName}</span>
        )}

        {/* Reply preview */}
        {message.replyTo && (
          <div className={`text-xs px-2 py-1 mb-1 rounded-lg border-l-2 border-orange-400 bg-orange-50 text-gray-500 max-w-full truncate ${isOwn ? 'text-right' : ''}`}>
            <span className="font-semibold text-orange-500">
              {members.find((m) => m.userId === message.replyTo!.senderId)?.nickname || 'Ai đó'}
            </span>: {message.replyTo.content.slice(0, 60)}
          </div>
        )}

        {/* Bubble */}
        <div className="relative">
          <div
            className={`relative px-3 py-2 rounded-2xl text-sm shadow-sm ${
              isOwn
                ? 'bg-orange-500 text-white rounded-br-none'
                : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
            } ${message.recalled ? 'opacity-60' : ''}`}
          >
            {renderContent(message, members, isOwn)}

            {/* Pinned badge */}
            {message.isPinned && (
              <Pin className="inline w-3 h-3 ml-1 opacity-60" />
            )}
          </div>

          {/* Hover toolbar */}
          {!message.recalled && (
            <div className={`absolute top-0 ${isOwn ? 'right-full mr-1' : 'left-full ml-1'} hidden group-hover:flex items-center gap-0.5 bg-white border border-gray-100 rounded-xl shadow-md px-1 py-0.5`}>
              {/* Emoji */}
              <div className="relative">
                <button
                  onClick={() => { setShowEmoji((v) => !v); setShowMenu(false); }}
                  className="p-1 rounded hover:bg-gray-100 text-gray-500"
                >
                  <SmilePlus className="w-3.5 h-3.5" />
                </button>
                {showEmoji && (
                  <div className={`absolute bottom-full mb-1 ${isOwn ? 'right-0' : 'left-0'} flex gap-1 bg-white border rounded-xl shadow-lg p-1.5 z-10`}>
                    {EMOJI_LIST.map((e) => (
                      <button
                        key={e}
                        onClick={() => { onReaction(message.messageId, e); setShowEmoji(false); }}
                        className={`text-base hover:scale-125 transition-transform ${myReactions.has(e) ? 'opacity-50' : ''}`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Reply */}
              <button
                onClick={() => onReply(message)}
                className="p-1 rounded hover:bg-gray-100 text-gray-500"
              >
                <Reply className="w-3.5 h-3.5" />
              </button>

              {/* More */}
              <div className="relative">
                <button
                  onClick={() => { setShowMenu((v) => !v); setShowEmoji(false); }}
                  className="p-1 rounded hover:bg-gray-100 text-gray-500"
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
                {showMenu && (
                  <div className={`absolute bottom-full mb-1 ${isOwn ? 'right-0' : 'left-0'} bg-white border rounded-xl shadow-lg py-1 z-10 min-w-[130px]`}>
                    {canManage && (
                      <button
                        onClick={() => { message.isPinned ? onUnpin(message.messageId) : onPin(message.messageId); setShowMenu(false); }}
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 flex items-center gap-2"
                      >
                        <Pin className="w-3.5 h-3.5" />
                        {message.isPinned ? 'Bỏ ghim' : 'Ghim tin nhắn'}
                      </button>
                    )}
                    {canRecall && (
                      <button
                        onClick={() => { onRecall(message.messageId); setShowMenu(false); }}
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 text-orange-600 flex items-center gap-2"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Thu hồi
                      </button>
                    )}
                    <button
                      onClick={() => { onDelete(message.messageId); setShowMenu(false); }}
                      className="w-full text-left px-3 py-1.5 text-xs hover:bg-gray-50 text-red-500 flex items-center gap-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Xoá phía tôi
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Reactions */}
        {totalReactions > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(message.reactions || {}).map(([emoji, users]) =>
              users.length > 0 ? (
                <button
                  key={emoji}
                  onClick={() => onReaction(message.messageId, emoji)}
                  className={`flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full border transition ${
                    users.includes(currentUserId)
                      ? 'bg-orange-100 border-orange-300 text-orange-700'
                      : 'bg-white border-gray-200 text-gray-600'
                  }`}
                >
                  {emoji} <span>{users.length}</span>
                </button>
              ) : null
            )}
          </div>
        )}

        {/* Timestamp */}
        <span className="text-[10px] text-gray-400 mt-0.5 px-1">{formatTime(message.createdAt)}</span>
      </div>
    </div>
  );
}
