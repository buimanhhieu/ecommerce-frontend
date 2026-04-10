import { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useConversations, useMessages, useCreateConversation, useSendMessage, useMarkAsRead } from '../hooks/useChat';
import { useChatSocket } from '../hooks/useChatSocket';
import { chatService } from '../services/chatService';
import { userService } from '@/features/user/services/userService';
import ConversationItem from '../components/ConversationItem';
import MessageBubble from '../components/MessageBubble';
import ChatInput from '../components/ChatInput';
import type { Conversation } from '../types';

const autoCreatedConversationKeys = new Set<string>();
const pendingAutoCreatedConversationKeys = new Set<string>();

interface ParticipantProfile {
  id: string;
  fullName?: string;
  avatarUrl?: string;
}

export default function ChatPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();
  const { activeConversationId, setActiveConversation, messages, typingUsers } = useChatStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isSendingMessageRef = useRef(false);

  // Cache of fetched participant profiles keyed by userId
  const [profileCache, setProfileCache] = useState<Record<string, ParticipantProfile>>({});

  // Data hooks
  const { data: conversations, isLoading: convsLoading } = useConversations();
  const { data: fetchedMessages, isLoading: msgsLoading } = useMessages(activeConversationId);
  const createConversation = useCreateConversation();
  const sendMessage = useSendMessage();
  const markAsRead = useMarkAsRead();

  // Socket
  const { emitTyping } = useChatSocket(activeConversationId);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
  }, [isAuthenticated, navigate]);

  // Fetch participant profiles for all conversations
  useEffect(() => {
    if (!conversations || !user) return;
    const isSeller = user.role?.toUpperCase() === 'SELLER';

    const idsToFetch = conversations
      .map((conv: Conversation) => (isSeller ? conv.userId : conv.sellerId))
      .filter((id): id is string => !!id && !profileCache[id]);

    const uniqueIds = [...new Set(idsToFetch)];
    if (uniqueIds.length === 0) return;

    uniqueIds.forEach((id) => {
      userService.getProfileById(id).then((profile) => {
        setProfileCache((prev) => ({ ...prev, [id]: { id, fullName: profile.fullName, avatarUrl: profile.avatarUrl } }));
      }).catch(() => {
        // silently ignore — fallback to generic name
      });
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, user]);

  // Auto-create conversation from query params (from product detail page)
  useEffect(() => {
    const sellerId = searchParams.get('sellerId');
    const rawProductId = searchParams.get('productId');
    const productId = rawProductId && rawProductId !== 'undefined' ? rawProductId : undefined;
    if (!sellerId || sellerId === 'undefined') return;

    const key = `${sellerId}:${productId ?? ''}`;
    if (
      activeConversationId ||
      autoCreatedConversationKeys.has(key) ||
      pendingAutoCreatedConversationKeys.has(key) ||
      createConversation.isPending
    ) {
      return;
    }

    const existingConversation = conversations?.find(
      (conv) => conv.sellerId === sellerId && conv.productId === productId
    );
    if (existingConversation) {
      autoCreatedConversationKeys.add(key);
      setActiveConversation(existingConversation.id);
      return;
    }

    pendingAutoCreatedConversationKeys.add(key);
    createConversation.mutate(
      { sellerId, productId },
      {
        onSuccess: (conv) => {
          autoCreatedConversationKeys.add(key);
          pendingAutoCreatedConversationKeys.delete(key);
          setActiveConversation(conv.id);
        },
        onError: () => {
          pendingAutoCreatedConversationKeys.delete(key);
        },
      }
    );
  }, [searchParams, activeConversationId, conversations, createConversation, setActiveConversation]);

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
      if (!activeConversationId || sendMessage.isPending || isSendingMessageRef.current) return;
      isSendingMessageRef.current = true;
      sendMessage.mutate(
        { conversationId: activeConversationId, payload: { type, content } },
        {
          onSettled: () => {
            isSendingMessageRef.current = false;
          },
        }
      );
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

  // Prefer store (has real-time socket messages) but fall back to query data on initial load
  const storeMessages = activeConversationId ? (messages[activeConversationId] ?? []) : [];
  const activeMessages = storeMessages.length > 0 ? storeMessages : (fetchedMessages ?? []);
  const activeConversation = conversations?.find((c) => c.id === activeConversationId);
  const isSeller = user?.role?.toUpperCase() === 'SELLER';

  // Resolve name for active conversation header
  const getOtherParticipantId = (conv: Conversation | undefined) => {
    if (!conv || !user) return undefined;
    return isSeller ? conv.userId : conv.sellerId;
  };

  const activeOtherParticipantId = getOtherParticipantId(activeConversation);
  const activeOtherProfile = activeOtherParticipantId ? profileCache[activeOtherParticipantId] : undefined;
  const activeParticipantName = activeOtherProfile?.fullName || (isSeller ? 'Người mua' : 'Người bán');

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
            conversations.map((conv) => {
              const otherId = isSeller ? conv.userId : conv.sellerId;
              const otherProfile = otherId ? profileCache[otherId] : undefined;
              return (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={conv.id === activeConversationId}
                  currentUserId={user?.id ?? ''}
                  onClick={() => handleSelectConversation(conv.id)}
                  otherParticipantName={otherProfile?.fullName}
                  otherParticipantAvatar={otherProfile?.avatarUrl}
                />
              );
            })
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
              <div className="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm overflow-hidden shrink-0">
                {activeOtherProfile?.avatarUrl ? (
                  <img src={activeOtherProfile.avatarUrl} alt={activeParticipantName} className="w-full h-full object-cover" />
                ) : (
                  activeParticipantName.charAt(0).toUpperCase()
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {activeParticipantName}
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
