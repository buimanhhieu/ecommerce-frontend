import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket } from '@/lib/socket';
import { useChatStore } from '@/stores/chatStore';
import type { Message, MessageType } from '../types';
import type { ChatNewNotification } from '@/types/api.types';

interface CallHandlers {
  onIncomingCall?: (data: {
    conversationId: string;
    callId: string;
    callType: 'video' | 'audio';
    callerId: string;
    callerName: string;
    offer: RTCSessionDescriptionInit;
  }) => void;
  onCallAnswered?: (data: { callId: string; answer: RTCSessionDescriptionInit }) => void;
  onCallRejected?: (data: { callId: string }) => void;
  onCallEnded?: (data: { callId: string }) => void;
  onSignal?: (data: { callId: string; signal: { type: string; candidate?: RTCIceCandidateInit } }) => void;
}

export function useChatSocket(conversationId: string | null, callHandlers?: CallHandlers) {
  const addMessage = useChatStore((s) => s.addMessage);
  const recallMessage = useChatStore((s) => s.recallMessage);
  const updateReactions = useChatStore((s) => s.updateReactions);
  const setTyping = useChatStore((s) => s.setTyping);
  const incrementUnreadChat = useChatStore((s) => s.incrementUnreadChat);
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const qc = useQueryClient();
  const socketRef = useRef(getSocket());
  const joinedRoomRef = useRef<string | null>(null);
  // Keep latest handlers without re-subscribing on each render
  const handlersRef = useRef<CallHandlers | undefined>(callHandlers);
  useEffect(() => { handlersRef.current = callHandlers; }, [callHandlers]);

  // Listen for new_notification globally (badge in header) — mount once
  useEffect(() => {
    const socket = socketRef.current;

    const handleNewNotification = (data: ChatNewNotification) => {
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

  // ── Call signaling — listen on personal room (always active) ─────────────
  useEffect(() => {
    const socket = socketRef.current;

    const handleIncomingCall = (data: Parameters<NonNullable<CallHandlers['onIncomingCall']>>[0]) => {
      handlersRef.current?.onIncomingCall?.(data);
    };
    const handleCallAnswered = (data: Parameters<NonNullable<CallHandlers['onCallAnswered']>>[0]) => {
      handlersRef.current?.onCallAnswered?.(data);
    };
    const handleCallRejected = (data: Parameters<NonNullable<CallHandlers['onCallRejected']>>[0]) => {
      handlersRef.current?.onCallRejected?.(data);
    };
    const handleCallEnded = (data: Parameters<NonNullable<CallHandlers['onCallEnded']>>[0]) => {
      handlersRef.current?.onCallEnded?.(data);
    };
    const handleSignal = (data: Parameters<NonNullable<CallHandlers['onSignal']>>[0]) => {
      handlersRef.current?.onSignal?.(data);
    };

    socket.on('incoming_call', handleIncomingCall);
    socket.on('call_answered', handleCallAnswered);
    socket.on('call_rejected', handleCallRejected);
    socket.on('call_ended', handleCallEnded);
    socket.on('webrtc_signal', handleSignal);

    return () => {
      socket.off('incoming_call', handleIncomingCall);
      socket.off('call_answered', handleCallAnswered);
      socket.off('call_rejected', handleCallRejected);
      socket.off('call_ended', handleCallEnded);
      socket.off('webrtc_signal', handleSignal);
    };
  }, []);

  useEffect(() => {
    const socket = socketRef.current;
    if (!conversationId) return;

    if (joinedRoomRef.current !== conversationId) {
      socket.emit('join_conversation', { conversationId });
      joinedRoomRef.current = conversationId;
    }

    const handleNewMessage = (data: { message: Record<string, unknown> }) => {
      const raw = data?.message ?? (data as unknown as Record<string, unknown>);
      const msgConvId = (raw.conversationId ?? conversationId) as string;
      const message: Message = {
        id: (raw.id ?? raw.messageId ?? '') as string,
        conversationId: msgConvId,
        senderId: (raw.senderId ?? '') as string,
        type: (raw.type ?? 'TEXT') as MessageType,
        content: (raw.content ?? '') as string,
        recalled: (raw.recalled ?? false) as boolean,
        reactions: (raw.reactions ?? {}) as Record<string, string[]>,
        createdAt: (raw.createdAt ?? new Date().toISOString()) as string,
      };
      // Only add to store if it actually belongs to this conversation
      if (msgConvId === conversationId) {
        addMessage(conversationId, message);
      }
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
