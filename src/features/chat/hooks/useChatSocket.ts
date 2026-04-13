import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';
import { useChatStore } from '@/stores/chatStore';
import type { Message, MessageType } from '../types';
import type { ChatNewNotification } from '@/types/api.types';

export function useChatSocket(conversationId: string | null) {
  const addMessage = useChatStore((s) => s.addMessage);
  const recallMessage = useChatStore((s) => s.recallMessage);
  const updateReactions = useChatStore((s) => s.updateReactions);
  const setTyping = useChatStore((s) => s.setTyping);
  const incrementUnreadChat = useChatStore((s) => s.incrementUnreadChat);
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const qc = useQueryClient();
  const socketRef = useRef(getSocket());
  // Track which room we've already joined to prevent double-join (React StrictMode)
  const joinedRoomRef = useRef<string | null>(null);

  // Listen for new_notification globally (badge in header) — mount once
  useEffect(() => {
    const socket = socketRef.current;

    const handleNewNotification = (data: ChatNewNotification) => {
      // Only increment badge if the incoming message is NOT from the active conversation
      if (data.conversationId !== activeConversationId) {
        incrementUnreadChat();
      }
      qc.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    };

    socket.on('new_notification', handleNewNotification);
    return () => {
      socket.off('new_notification', handleNewNotification);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConversationId]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!conversationId) return;

    // Join conversation room only once per conversationId (prevent StrictMode double-join)
    if (joinedRoomRef.current !== conversationId) {
      socket.emit('join_conversation', { conversationId });
      joinedRoomRef.current = conversationId;
    }

    // WebSocket payload: { message: { messageId, senderId, ... } }
    // Normalize messageId → id to match Message interface
    const handleNewMessage = (data: { message: Record<string, unknown> }) => {
      const raw = data?.message ?? (data as unknown as Record<string, unknown>);
      const message: Message = {
        id: (raw.id ?? raw.messageId ?? '') as string,
        conversationId: raw.conversationId as string | undefined,
        senderId: (raw.senderId ?? '') as string,
        type: (raw.type ?? 'TEXT') as MessageType,
        content: (raw.content ?? '') as string,
        recalled: (raw.recalled ?? false) as boolean,
        reactions: (raw.reactions ?? {}) as Record<string, string[]>,
        createdAt: (raw.createdAt ?? new Date().toISOString()) as string,
      };
      addMessage(conversationId, message);
      qc.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    };

    const handleMessageRecalled = (data: { conversationId: string; messageId: string }) => {
      recallMessage(data.conversationId, data.messageId);
    };

    const handleReactionUpdated = (data: { conversationId: string; messageId: string; reactions: Record<string, string[]> }) => {
      updateReactions(data.conversationId, data.messageId, data.reactions);
    };

    const handleTyping = ({ senderId, senderRole }: { senderId: string; senderRole: string }) => {
      setTyping(senderId, true);
      // Auto-clear typing after 3s
      setTimeout(() => setTyping(senderId, false), 3000);
      void senderRole;
    };

    const handleMessageRead = () => {
      qc.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('message_read', handleMessageRead);
    socket.on('message_recalled', handleMessageRecalled);
    socket.on('reaction_updated', handleReactionUpdated);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('message_read', handleMessageRead);
      socket.off('message_recalled', handleMessageRecalled);
      socket.off('reaction_updated', handleReactionUpdated);
    };
  }, [conversationId, addMessage, recallMessage, updateReactions, setTyping, qc]);

  const emitTyping = () => {
    if (!conversationId) return;
    socketRef.current.emit('typing', { conversationId });
  };

  return { emitTyping };
}
