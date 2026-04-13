import React, { useState, useRef, useEffect } from 'react';
import {
  FileText, RotateCcw, Trash2, Forward, SmilePlus,
  Copy, ShoppingBag, CheckCircle, Truck, Clock, XCircle, MoreHorizontal,
} from 'lucide-react';
import type { Message, InvoiceContent } from '../types';

interface Props {
  message: Message;
  isMine: boolean;
  searchQuery?: string;
  onRecall?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onForward?: (message: Message) => void;
  onReact?: (messageId: string, emoji: string) => void;
}

const QUICK_EMOJIS = ['❤️', '😂', '😮', '😢', '😡', '👍'];
const ALL_EMOJIS = [
  '❤️','😂','😮','😢','😡','👍','🥰','😎','🤩','🥳',
  '🤔','😅','😭','😱','🤯','🤗','🙄','😏','😤','🥺',
  '👏','🙌','🤝','🔥','✨','💯','🎉','🙏','💪','👀',
];

const ORDER_STATUS_MAP: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING:   { label: 'Chờ xác nhận', color: 'text-yellow-600 bg-yellow-50', icon: <Clock className="w-3.5 h-3.5" /> },
  CONFIRMED: { label: 'Đã xác nhận',  color: 'text-blue-600 bg-blue-50',   icon: <CheckCircle className="w-3.5 h-3.5" /> },
  SHIPPING:  { label: 'Đang giao',    color: 'text-orange-600 bg-orange-50', icon: <Truck className="w-3.5 h-3.5" /> },
  DELIVERED: { label: 'Đã giao',      color: 'text-green-600 bg-green-50',  icon: <CheckCircle className="w-3.5 h-3.5" /> },
  CANCELLED: { label: 'Đã huỷ',       color: 'text-red-600 bg-red-50',     icon: <XCircle className="w-3.5 h-3.5" /> },
};

function formatTime(ts: string): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString('vi-VN') + '₫';
}

// Highlight matching search text inside a string
function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part)
      ? <mark key={i} className="bg-yellow-200 text-yellow-900 rounded px-0.5">{part}</mark>
      : part
  );
}

// ── Emoji Picker Popup ────────────────────────────────────────────────────────
interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  isMine: boolean;
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose, isMine }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className={`absolute z-50 bottom-10 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 w-56 ${
        isMine ? 'right-0' : 'left-0'
      }`}
    >
      <div className="grid grid-cols-8 gap-0.5">
        {ALL_EMOJIS.map((e) => (
          <button
            key={e}
            onClick={() => { onSelect(e); onClose(); }}
            className="text-lg p-1 hover:bg-gray-100 rounded-lg transition-colors leading-none"
          >
            {e}
          </button>
        ))}
      </div>
    </div>
  );
};

// ── 3-dot Dropdown ────────────────────────────────────────────────────────────
interface DropdownProps {
  isMine: boolean;
  canRecall: boolean;
  canCopy: boolean;
  onRecall: () => void;
  onDelete: () => void;
  onForward: () => void;
  onCopy: () => void;
  onClose: () => void;
}

const Dropdown: React.FC<DropdownProps> = ({
  isMine, canRecall, canCopy,
  onRecall, onDelete, onForward, onCopy, onClose,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className={`absolute z-50 bottom-10 bg-white rounded-2xl shadow-2xl border border-gray-100 py-1 min-w-[168px] ${
        isMine ? 'right-0' : 'left-0'
      }`}
    >
      {canCopy && (
        <button
          onClick={() => { onCopy(); onClose(); }}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
        >
          <Copy className="w-4 h-4 text-gray-400 shrink-0" /> Sao chép
        </button>
      )}
      <button
        onClick={() => { onForward(); onClose(); }}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
      >
        <Forward className="w-4 h-4 text-gray-400 shrink-0" /> Chuyển tiếp
      </button>
      {isMine && canRecall && (
        <button
          onClick={() => { onRecall(); onClose(); }}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-orange-600 hover:bg-orange-50 transition-colors text-left"
        >
          <RotateCcw className="w-4 h-4 shrink-0" /> Thu hồi
        </button>
      )}
      <button
        onClick={() => { onDelete(); onClose(); }}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors text-left border-t border-gray-100"
      >
        <Trash2 className="w-4 h-4 shrink-0" /> Xoá tin nhắn
      </button>
    </div>
  );
};

// ── Invoice Card ──────────────────────────────────────────────────────────────
const InvoiceCard: React.FC<{ content: string; isMine: boolean }> = ({ content, isMine }) => {
  let data: InvoiceContent | null = null;
  try { data = JSON.parse(content); } catch { return null; }
  if (!data) return null;
  const statusInfo = ORDER_STATUS_MAP[data.status] ?? { label: data.status, color: 'text-gray-600 bg-gray-50', icon: null };

  return (
    <div className={`rounded-2xl overflow-hidden border shadow-sm w-64 ${isMine ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-white'}`}>
      <div className={`flex items-center gap-2 px-4 py-3 border-b ${isMine ? 'border-gray-600 bg-gray-800' : 'border-gray-100 bg-orange-50'}`}>
        <ShoppingBag className={`w-4 h-4 ${isMine ? 'text-orange-400' : 'text-orange-500'}`} />
        <span className={`text-xs font-semibold ${isMine ? 'text-orange-300' : 'text-orange-600'}`}>Hoá đơn đơn hàng</span>
      </div>
      <div className="px-4 py-3 space-y-2">
        <p className={`text-xs ${isMine ? 'text-gray-400' : 'text-gray-500'}`}>
          Mã đơn: <span className={`font-mono font-medium ${isMine ? 'text-gray-200' : 'text-gray-800'}`}>#{data.orderId.slice(-8).toUpperCase()}</span>
        </p>
        {data.items && data.items.length > 0 && (
          <div className="space-y-1">
            {data.items.slice(0, 2).map((item, i) => (
              <div key={i} className={`flex justify-between text-xs ${isMine ? 'text-gray-300' : 'text-gray-600'}`}>
                <span className="truncate flex-1 mr-2">{item.productName} x{item.quantity}</span>
                <span className="shrink-0">{formatCurrency(item.price)}</span>
              </div>
            ))}
            {data.items.length > 2 && <p className={`text-xs text-gray-400`}>+{data.items.length - 2} sản phẩm khác</p>}
          </div>
        )}
        <div className={`flex justify-between items-center pt-1 border-t ${isMine ? 'border-gray-600' : 'border-gray-100'}`}>
          <span className={`text-xs ${isMine ? 'text-gray-400' : 'text-gray-500'}`}>Tổng cộng</span>
          <span className={`text-sm font-bold ${isMine ? 'text-white' : 'text-gray-900'}`}>{formatCurrency(data.totalPrice)}</span>
        </div>
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
          {statusInfo.icon}{statusInfo.label}
        </div>
      </div>
    </div>
  );
};

// ── Reactions Bar ─────────────────────────────────────────────────────────────
const ReactionsBar: React.FC<{ reactions: Record<string, string[]>; onReact?: (emoji: string) => void }> = ({ reactions, onReact }) => {
  const entries = Object.entries(reactions).filter(([, u]) => u.length > 0);
  if (entries.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {entries.map(([emoji, users]) => (
        <button
          key={emoji}
          onClick={() => onReact?.(emoji)}
          className="flex items-center gap-1 bg-white border border-gray-200 rounded-full px-2 py-0.5 text-xs shadow-sm hover:bg-gray-50 transition-colors"
        >
          <span>{emoji}</span>
          {users.length > 1 && <span className="text-gray-500 text-[10px]">{users.length}</span>}
        </button>
      ))}
    </div>
  );
};

// ── Hover Toolbar (Messenger / Zalo style) ────────────────────────────────────
interface HoverToolbarProps {
  isMine: boolean;
  messageId: string;
  messageType: string;
  messageContent: string;
  onRecall?: (id: string) => void;
  onDelete?: (id: string) => void;
  onForward?: () => void;
  onReact?: (id: string, emoji: string) => void;
}

const HoverToolbar: React.FC<HoverToolbarProps> = ({
  isMine, messageId, messageType, messageContent,
  onRecall, onDelete, onForward, onReact,
}) => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleCopy = () => {
    if (messageType === 'TEXT') navigator.clipboard.writeText(messageContent).catch(() => {});
  };

  return (
    // opacity-0 → group-hover:opacity-100, transition smooth
    <div
      className={`
        flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150
        ${isMine ? 'flex-row-reverse mr-2' : 'flex-row ml-2'}
      `}
    >
      {/* Quick emoji buttons */}
      {QUICK_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => onReact?.(messageId, emoji)}
          className="text-base p-1 rounded-full hover:bg-gray-200/80 transition-colors leading-none"
          title={emoji}
        >
          {emoji}
        </button>
      ))}

      {/* Emoji picker trigger */}
      <div className="relative">
        <button
          onClick={() => { setShowEmojiPicker((v) => !v); setShowDropdown(false); }}
          className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200/80 transition-colors"
          title="Thêm cảm xúc"
        >
          <SmilePlus className="w-4 h-4" />
        </button>
        {showEmojiPicker && (
          <EmojiPicker
            isMine={isMine}
            onSelect={(emoji) => onReact?.(messageId, emoji)}
            onClose={() => setShowEmojiPicker(false)}
          />
        )}
      </div>

      {/* 3-dot menu */}
      <div className="relative">
        <button
          onClick={() => { setShowDropdown((v) => !v); setShowEmojiPicker(false); }}
          className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200/80 transition-colors"
          title="Thêm"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
        {showDropdown && (
          <Dropdown
            isMine={isMine}
            canRecall={!!(isMine && onRecall)}
            canCopy={messageType === 'TEXT'}
            onRecall={() => onRecall?.(messageId)}
            onDelete={() => onDelete?.(messageId)}
            onForward={() => onForward?.()}
            onCopy={handleCopy}
            onClose={() => setShowDropdown(false)}
          />
        )}
      </div>
    </div>
  );
};

// ── Main MessageBubble ────────────────────────────────────────────────────────
const MessageBubble: React.FC<Props> = ({
  message, isMine, searchQuery,
  onRecall, onDelete, onForward, onReact,
}) => {

  // ── Recalled state ──
  if (message.recalled) {
    return (
      <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-2`}>
        <div className="px-4 py-2 rounded-2xl text-xs italic text-gray-400 border border-dashed border-gray-300">
          Tin nhắn đã được thu hồi
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (message.type) {
      case 'IMAGE':
        return (
          <div className={`rounded-2xl overflow-hidden shadow-sm ${isMine ? 'rounded-br-none' : 'rounded-bl-none'}`}>
            <img src={message.content} alt="Ảnh" className="max-w-[260px] max-h-[280px] object-cover block" loading="lazy" />
          </div>
        );
      case 'VIDEO':
        return (
          <div className={`rounded-2xl overflow-hidden shadow-sm ${isMine ? 'rounded-br-none' : 'rounded-bl-none'}`}>
            <video src={message.content} controls className="max-w-[280px] max-h-[200px] block bg-black" preload="metadata" />
          </div>
        );
      case 'PDF':
        return (
          <a
            href={message.content}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-sm hover:opacity-80 transition-opacity ${
              isMine ? 'bg-gray-800 border-gray-700 rounded-br-none' : 'bg-white border-gray-200 rounded-bl-none'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isMine ? 'bg-orange-500' : 'bg-orange-100'}`}>
              <FileText className={`w-5 h-5 ${isMine ? 'text-white' : 'text-orange-500'}`} />
            </div>
            <div className="min-w-0">
              <p className={`text-sm font-medium truncate max-w-[160px] ${isMine ? 'text-white' : 'text-gray-800'}`}>
                {message.content.split('/').pop()?.split('_').slice(2).join('_') || 'Tài liệu PDF'}
              </p>
              <p className={`text-xs ${isMine ? 'text-gray-400' : 'text-gray-500'}`}>PDF • Nhấn để mở</p>
            </div>
          </a>
        );
      case 'INVOICE':
        return <InvoiceCard content={message.content} isMine={isMine} />;
      default:
        return (
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words max-w-[280px] ${
              isMine
                ? 'bg-gray-800 text-white rounded-br-none'
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }`}
          >
            {highlightText(message.content, searchQuery ?? '')}
          </div>
        );
    }
  };

  return (
    <div className={`flex items-end ${isMine ? 'justify-end' : 'justify-start'} mb-2 group`}>
      {/* Toolbar left (for received messages) */}
      {!isMine && (
        <HoverToolbar
          isMine={false}
          messageId={message.id}
          messageType={message.type}
          messageContent={message.content}
          onRecall={onRecall}
          onDelete={onDelete}
          onForward={() => onForward?.(message)}
          onReact={onReact}
        />
      )}

      {/* Bubble + reactions + time */}
      <div className={`max-w-[70%] flex flex-col gap-1 ${isMine ? 'items-end' : 'items-start'}`}>
        {renderContent()}
        <ReactionsBar
          reactions={message.reactions ?? {}}
          onReact={(emoji) => onReact?.(message.id, emoji)}
        />
        <span className="text-[11px] text-gray-400 px-1">{formatTime(message.createdAt)}</span>
      </div>

      {/* Toolbar right (for own messages) */}
      {isMine && (
        <HoverToolbar
          isMine={true}
          messageId={message.id}
          messageType={message.type}
          messageContent={message.content}
          onRecall={onRecall}
          onDelete={onDelete}
          onForward={() => onForward?.(message)}
          onReact={onReact}
        />
      )}
    </div>
  );
};

export default React.memo(MessageBubble);
