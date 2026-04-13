import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FileText, RotateCcw, Trash2, Forward, SmilePlus, Copy, ShoppingBag, CheckCircle, Truck, Clock, XCircle } from 'lucide-react';
import type { Message, InvoiceContent } from '../types';

interface Props {
  message: Message;
  isMine: boolean;
  onRecall?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
  onForward?: (message: Message) => void;
  onReact?: (messageId: string, emoji: string) => void;
}

const QUICK_EMOJIS = ['❤️', '😂', '😮', '😢', '😡', '👍'];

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

// ── Context Menu ────────────────────────────────────────────────────────────
interface ContextMenuProps {
  x: number;
  y: number;
  isMine: boolean;
  onRecall?: () => void;
  onDelete?: () => void;
  onForward?: () => void;
  onCopy?: () => void;
  onReact?: (emoji: string) => void;
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, isMine, onRecall, onDelete, onForward, onCopy, onReact, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  // Adjust position so menu stays in viewport
  const style: React.CSSProperties = {
    position: 'fixed',
    zIndex: 1000,
    top: y,
    left: x,
    maxWidth: '200px',
  };

  return (
    <div
      ref={ref}
      style={style}
      className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden py-1 min-w-[180px]"
    >
      {/* Quick emoji reactions */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-gray-100">
        {QUICK_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            onClick={() => { onReact?.(emoji); onClose(); }}
            className="text-xl hover:scale-125 transition-transform leading-none"
          >
            {emoji}
          </button>
        ))}
        <button
          onClick={() => { onReact?.('😀'); onClose(); }}
          className="text-gray-400 hover:text-gray-600 ml-1"
          title="Thêm reaction"
        >
          <SmilePlus className="w-4 h-4" />
        </button>
      </div>

      {onCopy && (
        <button
          onClick={() => { onCopy(); onClose(); }}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
        >
          <Copy className="w-4 h-4 text-gray-400" /> Sao chép
        </button>
      )}
      {onForward && (
        <button
          onClick={() => { onForward(); onClose(); }}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
        >
          <Forward className="w-4 h-4 text-gray-400" /> Chuyển tiếp
        </button>
      )}
      {isMine && onRecall && (
        <button
          onClick={() => { onRecall(); onClose(); }}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-orange-600 hover:bg-orange-50 transition-colors text-left"
        >
          <RotateCcw className="w-4 h-4" /> Thu hồi
        </button>
      )}
      {onDelete && (
        <button
          onClick={() => { onDelete(); onClose(); }}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors text-left"
        >
          <Trash2 className="w-4 h-4" /> Xoá (chỉ mình tôi)
        </button>
      )}
    </div>
  );
};

// ── Invoice Card ─────────────────────────────────────────────────────────────
const InvoiceCard: React.FC<{ content: string; isMine: boolean }> = ({ content, isMine }) => {
  let data: InvoiceContent | null = null;
  try { data = JSON.parse(content); } catch { return null; }
  if (!data) return null;

  const statusInfo = ORDER_STATUS_MAP[data.status] ?? { label: data.status, color: 'text-gray-600 bg-gray-50', icon: null };

  return (
    <div className={`rounded-2xl overflow-hidden border shadow-sm w-64 ${isMine ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-white'}`}>
      {/* Header */}
      <div className={`flex items-center gap-2 px-4 py-3 border-b ${isMine ? 'border-gray-600 bg-gray-800' : 'border-gray-100 bg-orange-50'}`}>
        <ShoppingBag className={`w-4 h-4 ${isMine ? 'text-orange-400' : 'text-orange-500'}`} />
        <span className={`text-xs font-semibold ${isMine ? 'text-orange-300' : 'text-orange-600'}`}>Hoá đơn đơn hàng</span>
      </div>

      <div className="px-4 py-3 space-y-2">
        <p className={`text-xs ${isMine ? 'text-gray-400' : 'text-gray-500'}`}>
          Mã đơn: <span className={`font-mono font-medium ${isMine ? 'text-gray-200' : 'text-gray-800'}`}>#{data.orderId.slice(-8).toUpperCase()}</span>
        </p>

        {/* Items preview */}
        {data.items && data.items.length > 0 && (
          <div className="space-y-1">
            {data.items.slice(0, 2).map((item, i) => (
              <div key={i} className={`flex justify-between text-xs ${isMine ? 'text-gray-300' : 'text-gray-600'}`}>
                <span className="truncate flex-1 mr-2">{item.productName} x{item.quantity}</span>
                <span className="shrink-0">{formatCurrency(item.price)}</span>
              </div>
            ))}
            {data.items.length > 2 && (
              <p className={`text-xs ${isMine ? 'text-gray-400' : 'text-gray-400'}`}>+{data.items.length - 2} sản phẩm khác</p>
            )}
          </div>
        )}

        {/* Total */}
        <div className={`flex justify-between items-center pt-1 border-t ${isMine ? 'border-gray-600' : 'border-gray-100'}`}>
          <span className={`text-xs ${isMine ? 'text-gray-400' : 'text-gray-500'}`}>Tổng cộng</span>
          <span className={`text-sm font-bold ${isMine ? 'text-white' : 'text-gray-900'}`}>{formatCurrency(data.totalPrice)}</span>
        </div>

        {/* Status badge */}
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
          {statusInfo.icon}
          {statusInfo.label}
        </div>
      </div>
    </div>
  );
};

// ── Reactions Bar ─────────────────────────────────────────────────────────────
const ReactionsBar: React.FC<{ reactions: Record<string, string[]>; onReact?: (emoji: string) => void }> = ({ reactions, onReact }) => {
  const entries = Object.entries(reactions).filter(([, users]) => users.length > 0);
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

// ── Main MessageBubble ────────────────────────────────────────────────────────
const MessageBubble: React.FC<Props> = ({ message, isMine, onRecall, onDelete, onForward, onReact }) => {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    // Keep menu within viewport
    const x = Math.min(e.clientX, window.innerWidth - 200);
    const y = Math.min(e.clientY, window.innerHeight - 280);
    setMenu({ x, y });
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    longPressTimer.current = setTimeout(() => {
      const touch = e.touches[0];
      const x = Math.min(touch.clientX, window.innerWidth - 200);
      const y = Math.min(touch.clientY, window.innerHeight - 280);
      setMenu({ x, y });
    }, 500);
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  }, []);

  const handleCopy = useCallback(() => {
    if (message.type === 'TEXT') navigator.clipboard.writeText(message.content).catch(() => {});
  }, [message]);

  // ── Recalled state ──
  if (message.recalled) {
    return (
      <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-3`}>
        <div className={`flex flex-col gap-1 ${isMine ? 'items-end' : 'items-start'}`}>
          <div className={`px-4 py-2 rounded-2xl text-sm italic border border-dashed ${isMine ? 'border-gray-500 text-gray-400' : 'border-gray-300 text-gray-400'}`}>
            Tin nhắn đã được thu hồi
          </div>
          <span className="text-[11px] text-gray-400 px-1">{formatTime(message.createdAt)}</span>
        </div>
      </div>
    );
  }

  // ── Bubble content ──
  const renderContent = () => {
    switch (message.type) {
      case 'IMAGE':
        return (
          <div className={`rounded-2xl overflow-hidden shadow-sm ${isMine ? 'rounded-br-none' : 'rounded-bl-none'}`}>
            <img
              src={message.content}
              alt="Ảnh"
              className="max-w-[260px] max-h-[280px] object-cover block"
              loading="lazy"
            />
          </div>
        );

      case 'VIDEO':
        return (
          <div className={`rounded-2xl overflow-hidden shadow-sm ${isMine ? 'rounded-br-none' : 'rounded-bl-none'}`}>
            <video
              src={message.content}
              controls
              className="max-w-[280px] max-h-[200px] block bg-black"
              preload="metadata"
            />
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

      default: // TEXT
        return (
          <div
            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap break-words max-w-[280px] ${
              isMine
                ? 'bg-gray-800 text-white rounded-br-none'
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }`}
          >
            {message.content}
          </div>
        );
    }
  };

  return (
    <>
      <div
        className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-3 group`}
        onContextMenu={handleContextMenu}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchMove={handleTouchEnd}
      >
        <div className={`max-w-[75%] flex flex-col gap-1 ${isMine ? 'items-end' : 'items-start'}`}>
          {renderContent()}

          {/* Reactions */}
          <ReactionsBar
            reactions={message.reactions ?? {}}
            onReact={(emoji) => onReact?.(message.id, emoji)}
          />

          <span className="text-[11px] text-gray-400 px-1">{formatTime(message.createdAt)}</span>
        </div>
      </div>

      {/* Context Menu */}
      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          isMine={isMine}
          onRecall={isMine ? () => onRecall?.(message.id) : undefined}
          onDelete={() => onDelete?.(message.id)}
          onForward={() => onForward?.(message)}
          onCopy={message.type === 'TEXT' ? handleCopy : undefined}
          onReact={(emoji) => onReact?.(message.id, emoji)}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
};

export default React.memo(MessageBubble);
