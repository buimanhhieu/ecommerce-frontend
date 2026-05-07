import { useState, useRef, useCallback } from 'react';
import { aiService } from '../services/aiService';

export interface AiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function useAiChat() {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const conversationIdRef = useRef<string | undefined>(undefined);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setLoading(true);

    try {
      const res = await aiService.chat({
        message: text,
        conversationId: conversationIdRef.current,
      });
      conversationIdRef.current = res.conversationId;
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Xin lỗi, tôi đang gặp sự cố. Vui lòng thử lại.' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const reset = useCallback(() => {
    setMessages([]);
    conversationIdRef.current = undefined;
  }, []);

  return { messages, loading, sendMessage, reset };
}
