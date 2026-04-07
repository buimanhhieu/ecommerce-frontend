import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';
import { useChatStore } from '@/stores/chatStore';
import type { Message } from '../types';

export function useChatSocket(conversationId: string | null) {
  const addMessage = useChatStore((s) => s.addMessage);
  const setTyping = useChatStore((s) => s.setTyping);
  const qc = useQueryClient();
  const socketRef = useRef(getSocket());

  useEffect(() => {
    const socket = socketRef.current;
    if (!conversationId) return;

    // Join conversation room
    socket.emit('join_conversation', { conversationId });

    // Listen new real-time messages
    const handleNewMessage = (message: Message) => {
      addMessage(conversationId, message);
      qc.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    };

    // Listen typing indicator
    const handleTyping = ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
      setTyping(userId, isTyping);
    };

    // Listen mark-as-read
    const handleMessageRead = () => {
      qc.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('message_read', handleMessageRead);

    return () => {
      socket.emit('leave_conversation', { conversationId });
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('message_read', handleMessageRead);
    };
  }, [conversationId, addMessage, setTyping, qc]);

  const emitTyping = (isTyping: boolean) => {
    if (!conversationId) return;
    socketRef.current.emit('typing', { conversationId, isTyping });
  };

  return { emitTyping };
}
