import React, { useState, useRef, FormEvent, KeyboardEvent, useEffect } from 'react';
import { Send, Image as ImageIcon, Smile, Plus, X, FileText, Video, Receipt, Pencil } from 'lucide-react';
import ImageEditorModal from './ImageEditorModal';

interface Props {
  onSend: (content: string, type?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'PDF' | 'INVOICE') => void;
  onUploadFile: (file: File) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  onOpenInvoice?: () => void;
  disabled?: boolean;
}

const EMOJI_LIST = [
  '😀','😂','🥰','😍','🤩','😎','🥳','🤔','😅','😭',
  '😱','🤯','😴','🤗','😏','🙄','😤','🥺','😇','🤣',
  '👍','👎','👏','🙌','🤝','🤜','❤️','🔥','✨','💯',
  '🎉','🎊','🙏','💪','👀','💀','🤡','👻','💩','🦄',
  '🌟','⭐','🌈','🌸','🌺','🍕','🍔','☕','🍰','🎂',
];

const IMAGE_TYPES = 'image/jpeg,image/png,image/gif,image/webp';
const VIDEO_TYPES = 'video/mp4,video/webm,video/quicktime,video/x-msvideo';
const FILE_TYPES  = 'application/pdf';

const ChatInput: React.FC<Props> = ({ onSend, onUploadFile, onTyping, onOpenInvoice, disabled }) => {
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [preview, setPreview] = useState<{ name: string; type: string; file: File; objectUrl: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editorSrc, setEditorSrc] = useState<string | null>(null);

  const fileInputRef  = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const emojiRef      = useRef<HTMLDivElement>(null);
  const isTypingRef   = useRef(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Revoke object URL on unmount / preview change
  useEffect(() => {
    return () => { if (preview?.objectUrl) URL.revokeObjectURL(preview.objectUrl); };
  }, [preview]);

  // Close emoji picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) setShowEmoji(false);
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
    if (preview) { handleSendFile(); return; }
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

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    // If image → open editor first
    if (file.type.startsWith('image/')) {
      if (editorSrc) URL.revokeObjectURL(editorSrc);
      const src = URL.createObjectURL(file);
      setEditorSrc(src);
      setShowEditor(true);
      return;
    }
    if (preview?.objectUrl) URL.revokeObjectURL(preview.objectUrl);
    setPreview({ name: file.name, type: file.type, file, objectUrl: URL.createObjectURL(file) });
  };

  const openEditorForPreview = () => {
    if (!preview || !preview.type.startsWith('image/')) return;
    if (editorSrc) URL.revokeObjectURL(editorSrc);
    const src = URL.createObjectURL(preview.file);
    setEditorSrc(src);
    setShowEditor(true);
  };

  const handleEditorDone = (editedFile: File) => {
    if (preview?.objectUrl) URL.revokeObjectURL(preview.objectUrl);
    if (editorSrc) URL.revokeObjectURL(editorSrc);
    setEditorSrc(null);
    setShowEditor(false);
    setPreview({
      name: editedFile.name,
      type: editedFile.type,
      file: editedFile,
      objectUrl: URL.createObjectURL(editedFile),
    });
  };

  const handleEditorCancel = () => {
    if (editorSrc) URL.revokeObjectURL(editorSrc);
    setEditorSrc(null);
    setShowEditor(false);
  };

  const handleSendFile = async () => {
    if (!preview || uploading) return;
    setUploading(true);
    try {
      await onUploadFile(preview.file);
      if (preview.objectUrl) URL.revokeObjectURL(preview.objectUrl);
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const clearPreview = () => {
    if (preview?.objectUrl) URL.revokeObjectURL(preview.objectUrl);
    setPreview(null);
  };

  const isImage = preview?.type.startsWith('image/');
  const isVideo = preview?.type.startsWith('video/');

  return (
    <div className="border-t border-gray-200 bg-white px-4 pt-3 pb-4 relative">
      {/* File/Image/Video preview */}
      {preview && (
        <div className="mb-3 flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
          {isImage ? (
            <div className="relative shrink-0">
              <img src={preview.objectUrl} alt={preview.name} className="w-14 h-14 object-cover rounded-lg" />
              <button
                type="button"
                onClick={openEditorForPreview}
                className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-orange-500 text-white shadow-md hover:bg-orange-600 transition-colors"
                title="Chỉnh sửa ảnh"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          ) : isVideo ? (
            <video src={preview.objectUrl} className="w-14 h-14 object-cover rounded-lg shrink-0 bg-black" />
          ) : (
            <div className="w-14 h-14 flex items-center justify-center bg-orange-100 rounded-lg shrink-0">
              <FileText className="w-6 h-6 text-orange-500" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{preview.name}</p>
            <p className="text-xs text-gray-400">
              {isImage ? 'Ảnh' : isVideo ? 'Video' : 'Tài liệu PDF'}
            </p>
          </div>
          <button type="button" onClick={clearPreview} className="p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Image Editor Modal */}
      {showEditor && editorSrc && (
        <ImageEditorModal
          imageSrc={editorSrc}
          onDone={handleEditorDone}
          onCancel={handleEditorCancel}
        />
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {/* Left icons */}
        <div className="flex items-center gap-0.5 shrink-0 pb-1">
          {/* PDF */}
          <button type="button" onClick={() => fileInputRef.current?.click()} disabled={disabled}
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors" aria-label="Đính kèm PDF">
            <Plus className="w-5 h-5" />
          </button>
          <input ref={fileInputRef} type="file" accept={FILE_TYPES} className="hidden" onChange={pickFile} />

          {/* Image */}
          <button type="button" onClick={() => imageInputRef.current?.click()} disabled={disabled}
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors" aria-label="Gửi ảnh">
            <ImageIcon className="w-5 h-5" />
          </button>
          <input ref={imageInputRef} type="file" accept={IMAGE_TYPES} className="hidden" onChange={pickFile} />

          {/* Video */}
          <button type="button" onClick={() => videoInputRef.current?.click()} disabled={disabled}
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors" aria-label="Gửi video">
            <Video className="w-5 h-5" />
          </button>
          <input ref={videoInputRef} type="file" accept={VIDEO_TYPES} className="hidden" onChange={pickFile} />

          {/* Invoice */}
          <button type="button" onClick={onOpenInvoice} disabled={disabled}
            className="p-2 rounded-full text-gray-400 hover:text-orange-500 hover:bg-orange-50 transition-colors" aria-label="Gửi hoá đơn">
            <Receipt className="w-5 h-5" />
          </button>

          {/* Emoji */}
          <div className="relative" ref={emojiRef}>
            <button type="button" onClick={() => setShowEmoji((v) => !v)} disabled={disabled}
              className={`p-2 rounded-full transition-colors ${showEmoji ? 'text-orange-500 bg-orange-50' : 'text-gray-400 hover:text-orange-500 hover:bg-orange-50'}`} aria-label="Emoji">
              <Smile className="w-5 h-5" />
            </button>
            {showEmoji && (
              <div className="absolute bottom-12 left-0 z-50 bg-white border border-gray-200 rounded-2xl shadow-xl p-3 w-64">
                <div className="grid grid-cols-10 gap-1">
                  {EMOJI_LIST.map((emoji) => (
                    <button key={emoji} type="button" onClick={() => handleEmojiClick(emoji)}
                      className="text-xl hover:bg-gray-100 rounded-lg p-0.5 transition-colors leading-none">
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
          placeholder={preview ? 'Thêm chú thích...' : 'Nhập tin nhắn...'}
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
        Enter để gửi • Shift+Enter xuống dòng • Chuột phải vào tin nhắn để xem thêm
      </p>
    </div>
  );
};

export default React.memo(ChatInput);
