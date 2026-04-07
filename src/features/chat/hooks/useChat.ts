import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { chatService } from '../services/chatService';
import { useChatStore } from '@/stores/chatStore';
import type { CreateConversationPayload, SendMessagePayload } from '../types';

const CONVERSATIONS_KEY = ['chat', 'conversations'];

export function useConversations() {
  return useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: () => chatService.getConversations(),
    refetchInterval: 15000, // poll mỗi 15 giây
  });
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
  const addMessage = useChatStore((s) => s.addMessage);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      conversationId,
      payload,
    }: {
      conversationId: string;
      payload: SendMessagePayload;
    }) => chatService.sendMessage(conversationId, payload),
    onSuccess: (message, { conversationId }) => {
      // Optimistic: thêm ngay vào store
      addMessage(conversationId, message);
      qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    },
    onError: () => toast.error('Không thể gửi tin nhắn.'),
  });
}

export function useMarkAsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (conversationId: string) => chatService.markAsRead(conversationId),
    onSuccess: () => qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY }),
  });
}
