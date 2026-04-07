import { create } from 'zustand';
import type { Message } from '@/features/chat/types';

interface ChatState {
  activeConversationId: string | null;
  messages: Record<string, Message[]>; // key: conversationId
  typingUsers: Record<string, boolean>; // key: userId

  setActiveConversation: (id: string | null) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setMessages: (conversationId: string, messages: Message[]) => void;
  setTyping: (userId: string, isTyping: boolean) => void;
  clearTyping: () => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  activeConversationId: null,
  messages: {},
  typingUsers: {},

  setActiveConversation: (id) => set({ activeConversationId: id }),

  addMessage: (conversationId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: [...(state.messages[conversationId] ?? []), message],
      },
    })),

  setMessages: (conversationId, messages) =>
    set((state) => ({
      messages: { ...state.messages, [conversationId]: messages },
    })),

  setTyping: (userId, isTyping) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [userId]: isTyping },
    })),

  clearTyping: () => set({ typingUsers: {} }),
}));
