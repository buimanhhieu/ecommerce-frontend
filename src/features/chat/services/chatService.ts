import api from '@/lib/axios';
import type { Conversation, Message, SendMessagePayload, CreateConversationPayload } from '../types';

export const chatService = {
  getOrCreateConversation: (payload: CreateConversationPayload) =>
    api.post<Conversation>('/api/chat/conversations', payload).then((r) => r.data),

  getConversations: () =>
    api.get<Conversation[]>('/api/chat/conversations').then((r) => r.data),

  getConversationDetail: (conversationId: string) =>
    api.get<Conversation>(`/api/chat/conversations/${conversationId}`).then((r) => r.data),

  getMessages: (conversationId: string, params?: { limit?: number; lastKey?: string }) =>
    api
      .get<Message[]>(`/api/chat/conversations/${conversationId}/messages`, { params })
      .then((r) => r.data),

  sendMessage: (conversationId: string, payload: SendMessagePayload) =>
    api
      .post<Message>(`/api/chat/conversations/${conversationId}/messages`, payload)
      .then((r) => r.data),

  markAsRead: (conversationId: string) =>
    api.put<Conversation>(`/api/chat/conversations/${conversationId}/read`).then((r) => r.data),

  uploadFile: (file: File, conversationId: string) => {
    const form = new FormData();
    form.append('file', file);
    return api
      .post<{ message: string; data: { url?: string } }>(
        `/api/chat/upload?conversationId=${conversationId}`,
        form,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      )
      .then((r) => r.data);
  },
};
