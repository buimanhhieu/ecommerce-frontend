import { useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useConversations, useMessages, useCreateConversation, useSendMessage, useMarkAsRead } from '../hooks/useChat';
import { useChatSocket } from '../hooks/useChatSocket';
import { chatService } from '../services/chatService';
import ConversationItem from '../components/ConversationItem';
import MessageBubble from '../components/MessageBubble';
import ChatInput from '../components/ChatInput';

export default function ChatPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();
  const { activeConversationId, setActiveConversation, messages, typingUsers } = useChatStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Data hooks
  const { data: conversations, isLoading: convsLoading } = useConversations();
  const { isLoading: msgsLoading } = useMessages(activeConversationId);
  const createConversation = useCreateConversation();
  const sendMessage = useSendMessage();
  const markAsRead = useMarkAsRead();

  // Socket
  const { emitTyping } = useChatSocket(activeConversationId);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
  }, [isAuthenticated, navigate]);

  // Auto-create conversation from query params (from product detail page)
  useEffect(() => {
    const sellerId = searchParams.get('sellerId');
    const productId = searchParams.get('productId');
    if (sellerId) {
      createConversation.mutate(
        { sellerId, productId: productId ?? undefined },
        {
          onSuccess: (conv) => setActiveConversation(conv.id),
        }
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeConversationId]);

  // Mark as read when switching conversations
  useEffect(() => {
    if (activeConversationId) markAsRead.mutate(activeConversationId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConversationId]);

  const handleSelectConversation = useCallback(
    (id: string) => setActiveConversation(id),
    [setActiveConversation]
  );

  const handleSend = useCallback(
    (content: string, type: 'TEXT' | 'IMAGE' = 'TEXT') => {
      if (!activeConversationId) return;
      sendMessage.mutate({ conversationId: activeConversationId, payload: { type, content } });
    },
    [activeConversationId, sendMessage]
  );

  const handleUploadImage = useCallback(
    async (file: File) => {
      if (!activeConversationId) return;
      try {
        const res = await chatService.uploadFile(file, activeConversationId);
        const url = res?.data?.url;
        if (url) handleSend(url, 'IMAGE');
      } catch {
        // silent
      }
    },
    [activeConversationId, handleSend]
  );

  const activeMessages = activeConversationId ? (messages[activeConversationId] ?? []) : [];
  const activeConversation = conversations?.find((c) => c.id === activeConversationId);
  const otherParticipant = activeConversation?.participants?.find((p) => p !== user?.id) ?? '';

  // People currently typing (excluding self)
  const someoneTyping = Object.entries(typingUsers).some(
    ([uid, typing]) => typing && uid !== user?.id
  );

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-50">

      {/* ── Left: Conversation List ── */}
      <div className={`w-full md:w-80 shrink-0 bg-white border-r border-gray-100 flex flex-col ${activeConversationId ? 'hidden md:flex' : 'flex'}`}>
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-orange-500" />
            Tin nhắn
          </h2>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {convsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-orange-400 animate-spin" />
            </div>
          ) : !conversations || conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <MessageCircle className="w-12 h-12 text-gray-200 mb-3" />
              <p className="text-gray-500 font-medium text-sm">Chưa có tin nhắn nào</p>
              <p className="text-xs text-gray-400 mt-1">Chat với người bán từ trang sản phẩm</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isActive={conv.id === activeConversationId}
                currentUserId={user?.id ?? ''}
                onClick={() => handleSelectConversation(conv.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* ── Right: Chat Window ── */}
      <div className={`flex-1 flex flex-col ${!activeConversationId ? 'hidden md:flex' : 'flex'}`}>
        {activeConversationId ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-6 py-4 bg-white border-b border-gray-100 shadow-sm">
              <button
                onClick={() => setActiveConversation(null)}
                className="md:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Quay lại danh sách"
              >
                ←
              </button>
              <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
                {otherParticipant.charAt(0).toUpperCase() || '?'}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {otherParticipant.length > 20 ? `${otherParticipant.slice(0, 8)}...${otherParticipant.slice(-6)}` : otherParticipant || 'Người dùng'}
                </p>
                {someoneTyping && (
                  <p className="text-xs text-orange-500 animate-pulse">đang nhập...</p>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
              {msgsLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-6 h-6 text-orange-400 animate-spin" />
                </div>
              ) : activeMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageCircle className="w-10 h-10 text-gray-200 mb-2" />
                  <p className="text-sm text-gray-400">Hãy bắt đầu cuộc trò chuyện!</p>
                </div>
              ) : (
                activeMessages.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isMine={msg.senderId === user?.id}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <ChatInput
              onSend={handleSend}
              onUploadImage={handleUploadImage}
              onTyping={emitTyping}
              disabled={sendMessage.isPending}
            />
          </>
        ) : (
          /* Empty state when no conversation selected */
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-20 h-20 rounded-2xl bg-orange-50 flex items-center justify-center mb-4">
              <MessageCircle className="w-10 h-10 text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Chọn cuộc trò chuyện</h3>
            <p className="text-sm text-gray-400 max-w-xs">
              Chọn một cuộc trò chuyện ở bên trái hoặc chat với người bán từ trang sản phẩm
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
