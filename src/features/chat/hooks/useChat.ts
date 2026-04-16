import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { chatService } from '../services/chatService';
import { useChatStore } from '@/stores/chatStore';
import { useAuthStore } from '@/stores/authStore';
import type { CreateConversationPayload, SendMessagePayload, Conversation } from '../types';

const CONVERSATIONS_KEY = ['chat', 'conversations'];

export function useConversations() {
  const setTotalUnreadChat = useChatStore((s) => s.setTotalUnreadChat);
  const user = useAuthStore((s) => s.user);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const query = useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: () => chatService.getConversations(),
    enabled: isAuthenticated,
    refetchInterval: isAuthenticated ? 30000 : false,
  });

  useEffect(() => {
    if (query.data && user) {
      const list = Array.isArray(query.data) ? query.data : [];
      const total = list.reduce((sum, conv: Conversation) => {
        const unread = user.role?.toUpperCase() === 'SELLER' ? (conv.unreadSeller ?? 0) : (conv.unreadUser ?? 0);
        return sum + unread;
      }, 0);
      setTotalUnreadChat(total);
    }
  }, [query.data, user, setTotalUnreadChat]);

  return query;
}

export function useMessages(conversationId: string | null) {
  const setMessages = useChatStore((s) => s.setMessages);
  return useQuery({
    queryKey: ['chat', 'messages', conversationId],
    queryFn: async () => {
      const msgs = await chatService.getMessages(conversationId!, { limit: 50 });
      if (conversationId) setMessages(conversationId, msgs);
      return msgs;
    },
    enabled: !!conversationId,
    staleTime: 0,       // always consider data stale so it refetches on mount/focus
    refetchOnMount: true,
  });
}

export function useCreateConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateConversationPayload) =>
      chatService.getOrCreateConversation(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    },
    onError: () => toast.error('Không thể tạo cuộc trò chuyện.'),
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      conversationId,
      payload,
    }: {
      conversationId: string;
      payload: SendMessagePayload;
    }) => chatService.sendMessage(conversationId, payload),
    onSuccess: (_, { conversationId }) => {
      // Do NOT add to store here — the socket's new_message event will deliver it.
      // Adding here + socket would cause duplicates.
      qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
      qc.invalidateQueries({ queryKey: ['chat', 'messages', conversationId] });
    },
    onError: () => toast.error('Không thể gửi tin nhắn.'),
  });
}

export function useMarkAsRead() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setTotalUnreadChat = useChatStore((s) => s.setTotalUnreadChat);
  return useMutation({
    mutationFn: (conversationId: string) => chatService.markAsRead(conversationId),
    onMutate: (conversationId) => {
      const isSeller = user?.role?.toUpperCase() === 'SELLER';
      // Optimistically zero out unread count for this conversation
      qc.setQueryData<Conversation[]>(CONVERSATIONS_KEY, (old) => {
        if (!old) return old;
        const updated = old.map((conv) => {
          if (conv.id !== conversationId) return conv;
          return isSeller ? { ...conv, unreadSeller: 0 } : { ...conv, unreadUser: 0 };
        });
        // Recalculate total unread
        const total = updated.reduce((sum, conv) => {
          const unread = isSeller ? (conv.unreadSeller ?? 0) : (conv.unreadUser ?? 0);
          return sum + unread;
        }, 0);
        setTotalUnreadChat(total);
        return updated;
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY }),
  });
}
