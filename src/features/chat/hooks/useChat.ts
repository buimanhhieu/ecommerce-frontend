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
      const isSeller = user.role?.toUpperCase() === 'SELLER';
      const total = list.reduce((sum, conv: Conversation) => {
        // DIRECT conversations always use unreadUser (each participant has their own record)
        const unread = (conv.conversationType === 'DIRECT' || !isSeller)
          ? (conv.unreadUser ?? 0)
          : (conv.unreadSeller ?? 0);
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

export function useDeleteConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) => chatService.deleteConversation(conversationId),
    onSuccess: (_, conversationId) => {
      // Remove from conversations list cache immediately (don't wait for refetch)
      qc.setQueryData<Conversation[]>(CONVERSATIONS_KEY, (old) =>
        old ? old.filter((c) => c.id !== conversationId) : old
      );
      // Remove cached messages for this conversation
      qc.removeQueries({ queryKey: ['chat', 'messages', conversationId] });
    },
    onError: () => toast.error('Không thể xoá cuộc trò chuyện.'),
  });
}

export function useMarkAsRead() {
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setTotalUnreadChat = useChatStore((s) => s.setTotalUnreadChat);
  return useMutation({
    mutationFn: (conversationId: string) => chatService.markAsRead(conversationId),
    onMutate: async (conversationId) => {
      // Hủy mọi refetch đang chạy để optimistic update không bị overwrite
      // bởi response cũ (vd: invalidate từ handleNewMessage vừa được trigger)
      await qc.cancelQueries({ queryKey: CONVERSATIONS_KEY });
      const isSeller = user?.role?.toUpperCase() === 'SELLER';
      qc.setQueryData<Conversation[]>(CONVERSATIONS_KEY, (old) => {
        if (!old) return old;
        const updated = old.map((conv) => {
          if (conv.id !== conversationId) return conv;
          // DIRECT conversations always track unreadUser per participant record
          const isDirect = conv.conversationType === 'DIRECT';
          return (isDirect || !isSeller) ? { ...conv, unreadUser: 0 } : { ...conv, unreadSeller: 0 };
        });
        const total = updated.reduce((sum, conv) => {
          const isDirect = conv.conversationType === 'DIRECT';
          const unread = (isDirect || !isSeller) ? (conv.unreadUser ?? 0) : (conv.unreadSeller ?? 0);
          return sum + unread;
        }, 0);
        setTotalUnreadChat(total);
        return updated;
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY }),
  });
}

export function useReportConversation() {
  return useMutation({
    mutationFn: ({
      conversationId,
      reason,
      description,
      evidenceMessageIds,
    }: {
      conversationId: string;
      reason: string;
      description: string;
      evidenceMessageIds: string[];
    }) =>
      chatService.reportConversation(conversationId, {
        reason,
        description,
        evidenceMessageIds,
      }),
    onSuccess: () => {
      toast.success('Đã gửi báo cáo. Chúng tôi sẽ xem xét trong 24h');
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Lỗi khi gửi báo cáo.';
      toast.error(message);
    },
  });
}
