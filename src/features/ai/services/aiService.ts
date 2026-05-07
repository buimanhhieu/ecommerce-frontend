import api from '@/lib/axios';

export interface AiChatRequest {
  message: string;
  conversationId?: string;
  requestId?: string;
}

export interface AiChatResponse {
  conversationId: string;
  reply: string;
}

export const aiService = {
  chat: async (payload: AiChatRequest): Promise<AiChatResponse> => {
    const { data } = await api.post('/api/ai/chat', payload);
    return data;
  },
};
