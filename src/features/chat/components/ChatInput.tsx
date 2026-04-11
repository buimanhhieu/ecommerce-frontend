import React, { useState, useRef, FormEvent, KeyboardEvent, useEffect } from 'react';
import { Send, Image as ImageIcon, Smile, Plus, X, FileText } from 'lucide-react';

interface Props {
  onSend: (content: string, type?: 'TEXT' | 'IMAGE') => void;
  onUploadImage: (file: File) => void;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

const EMOJI_LIST = [
  '😀','😂','🥰','😍','🤩','😎','🥳','🤔','😅','😭',
  '😱','🤯','😴','🤗','😏','🙄','😤','🥺','😇','🤣',
  '👍','👎','👏','🙌','🤝','🤜','❤️','🔥','✨','💯',
  '🎉','🎊','🙏','💪','👀','💀','🤡','👻','💩','🦄',
  '🌟','⭐','🌈','🌸','🌺','🍕','🍔','☕','🍰','🎂',
];

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];

const ChatInput: React.FC<Props> = ({ onSend, onUploadImage, onTyping, disabled }) => {
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [preview, setPreview] = useState<{ name: string; type: string; file: File } | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const emojiRef = useRef<HTMLDivElement>(null);
  const isTypingRef = useRef(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close emoji picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const stopTyping = () => {
    if (isTypingRef.current) { onTyping(false); isTypingRef.current = false; }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (!isTypingRef.current) { onTyping(true); isTypingRef.current = true; }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(stopTyping, 1000);
  };

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    // Nếu có file pending thì upload file trước
    if (preview) {
      handleSendFile();
      return;
    }
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    onTyping(false);
    isTypingRef.current = false;
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  const handleEmojiClick = (emoji: string) => {
    setText((prev) => prev + emoji);
    setShowEmoji(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview({ name: file.name, type: file.type, file });
    e.target.value = '';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) return;
    setPreview({ name: file.name, type: file.type, file });
    e.target.value = '';
  };

  const handleSendFile = async () => {
    if (!preview || uploading) return;
    setUploading(true);
    try {
      await onUploadImage(preview.file);
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const isImage = preview?.type.startsWith('image/');

  return (
    <div className="border-t border-gray-200 bg-white px-4 pt-3 pb-4 relative">
      {/* File/Image preview */}
      {preview && (
        <div className="mb-3 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
          {isImage ? (
            <img
              src={URL.createObjectURL(preview.file)}
              alt={preview.name}
              className="w-14 h-14 object-cover rounded-lg shrink-0"
            />
          ) : (
            <div className="w-14 h-14 flex items-center justify-center bg-orange-100 rounded-lg shrink-0">
              <FileText className="w-6 h-6 text-orange-500" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{preview.name}</p>
            <p className="text-xs text-gray-400">{isImage ? 'Ảnh' : 'Tài liệu PDF'}</p>
          </div>
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {/* Left icons */}
        <div className="flex items-center gap-1 shrink-0 pb-1">
          {/* File (PDF + other) */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
            aria-label="Đính kèm file"
          >
            <Plus className="w-5 h-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={handleFileSelect}
          />

          {/* Image */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            disabled={disabled}
            aria-label="Gửi ảnh"
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={handleImageSelect}
          />

          {/* Emoji */}
          <div className="relative" ref={emojiRef}>
            <button
              type="button"
              onClick={() => setShowEmoji((v) => !v)}
              disabled={disabled}
              className={`p-2 rounded-full transition-colors ${showEmoji ? 'text-orange-500 bg-orange-50' : 'text-gray-400 hover:text-orange-500 hover:bg-orange-50'}`}
              aria-label="Emoji"
            >
              <Smile className="w-5 h-5" />
            </button>

            {/* Emoji picker popup */}
            {showEmoji && (
              <div className="absolute bottom-12 left-0 z-50 bg-white border border-gray-200 rounded-2xl shadow-xl p-3 w-64">
                <div className="grid grid-cols-10 gap-1">
                  {EMOJI_LIST.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleEmojiClick(emoji)}
                      className="text-xl hover:bg-gray-100 rounded-lg p-0.5 transition-colors leading-none"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Textarea */}
        <textarea
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={preview ? 'Thêm chú thích...' : 'Type your message...'}
          rows={1}
          disabled={disabled}
          className="flex-1 resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-orange-300 focus:bg-white transition-all max-h-32 leading-relaxed"
          style={{ minHeight: '42px' }}
        />

        {/* Send */}
        <button
          type="submit"
          disabled={disabled || uploading || (!text.trim() && !preview)}
          aria-label="Gửi"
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
