export interface Conversation {
  id: string;
  participants: string[];
  productId?: string;
  lastMessage?: string;
  updatedAt?: string;
  unreadCount?: number;
}

export interface Message {
  id: string;
  conversationId?: string;
  senderId: string;
  type: 'TEXT' | 'IMAGE';
  content: string;
  createdAt: string;
}

export interface SendMessagePayload {
  type: 'TEXT' | 'IMAGE';
  content: string;
}

export interface CreateConversationPayload {
  sellerId: string;
  productId?: string;
}
