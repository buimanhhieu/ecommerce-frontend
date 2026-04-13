import { create } from 'zustand';
import type { Message } from '@/features/chat/types';

interface ChatState {
  activeConversationId: string | null;
  messages: Record<string, Message[]>; // key: conversationId
  typingUsers: Record<string, boolean>; // key: userId
  totalUnreadChat: number;

  setActiveConversation: (id: string | null) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setMessages: (conversationId: string, messages: Message[]) => void;
  recallMessage: (conversationId: string, messageId: string) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  updateReactions: (conversationId: string, messageId: string, reactions: Record<string, string[]>) => void;
  setTyping: (userId: string, isTyping: boolean) => void;
  clearTyping: () => void;
  setTotalUnreadChat: (count: number) => void;
  incrementUnreadChat: () => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  activeConversationId: null,
  messages: {},
  typingUsers: {},
  totalUnreadChat: 0,

  setActiveConversation: (id) => set({ activeConversationId: id }),

  addMessage: (conversationId, message) =>
    set((state) => {
      const existing = state.messages[conversationId] ?? [];
      // Deduplicate: skip if same message ID already in list
      if (message.id && existing.some((m) => m.id === message.id)) return state;
      return {
        messages: {
          ...state.messages,
          [conversationId]: [...existing, message],
        },
      };
    }),

  setMessages: (conversationId, messages) =>
    set((state) => ({
      messages: { ...state.messages, [conversationId]: messages },
    })),

  recallMessage: (conversationId, messageId) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] ?? []).map((m) =>
          m.id === messageId ? { ...m, recalled: true, content: '' } : m
        ),
      },
    })),

  deleteMessage: (conversationId, messageId) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] ?? []).filter((m) => m.id !== messageId),
      },
    })),

  updateReactions: (conversationId, messageId, reactions) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] ?? []).map((m) =>
          m.id === messageId ? { ...m, reactions } : m
        ),
      },
    })),

  setTyping: (userId, isTyping) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [userId]: isTyping },
    })),

  clearTyping: () => set({ typingUsers: {} }),

  setTotalUnreadChat: (count) => set({ totalUnreadChat: count }),

  incrementUnreadChat: () =>
    set((state) => ({ totalUnreadChat: state.totalUnreadChat + 1 })),
}));
