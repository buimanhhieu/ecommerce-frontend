import React, { useState, useRef, FormEvent, KeyboardEvent } from 'react';
import { Send, Image as ImageIcon, Smile, Plus } from 'lucide-react';

interface Props {
  onSend: (content: string, type?: 'TEXT' | 'IMAGE') => void;
  onUploadImage: (file: File) => void;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

const ChatInput: React.FC<Props> = ({ onSend, onUploadImage, onTyping, disabled }) => {
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isTypingRef = useRef(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopTyping = () => {
    if (isTypingRef.current) {
      onTyping(false);
      isTypingRef.current = false;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (!isTypingRef.current) {
      onTyping(true);
      isTypingRef.current = true;
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(stopTyping, 1000);
  };

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    onTyping(false);
    isTypingRef.current = false;
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadImage(file);
    e.target.value = '';
  };

  return (
    <div className="border-t border-gray-200 bg-white px-4 pt-3 pb-4">
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {/* Left action icons */}
        <div className="flex items-center gap-1 shrink-0 pb-1">
          <button
            type="button"
            disabled={disabled}
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
            aria-label="Thêm"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            aria-label="Gửi ảnh"
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <button
            type="button"
            disabled={disabled}
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
            aria-label="Emoji"
          >
            <Smile className="w-5 h-5" />
          </button>
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

        {/* Textarea */}
        <textarea
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          rows={1}
          disabled={disabled}
          className="flex-1 resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-orange-300 focus:bg-white transition-all max-h-32 leading-relaxed"
          style={{ minHeight: '42px' }}
        />

        {/* Send button */}
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          aria-label="Gửi tin nhắn"
          className="p-2.5 rounded-full bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm shrink-0 mb-0.5"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
      <p className="text-[11px] text-gray-400 text-center mt-2">
        Press Enter to send. Shift + Enter for new line.
      </p>
    </div>
  );
};

export default React.memo(ChatInput);
