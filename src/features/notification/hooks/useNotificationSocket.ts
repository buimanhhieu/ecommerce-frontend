import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getStompClient, disconnectStomp } from '@/lib/stompClient';
import { useNotificationStore } from '@/stores/notificationStore';
import { Notification } from '@/types/api.types';
import { toast } from 'sonner';

export const useNotificationSocket = (userId: string | undefined) => {
  const addNotification = useNotificationStore((s) => s.addNotification);
  const qc = useQueryClient();

  useEffect(() => {
    if (!userId) return;

    let client: ReturnType<typeof getStompClient>;
    try {
      client = getStompClient();
    } catch (e) {
      console.warn('[NotificationSocket] Failed to get STOMP client:', e);
      return;
    }

    client.onConnect = () => {
      client.subscribe(`/topic/notifications/${userId}`, (frame) => {
        try {
          const notification: Notification = JSON.parse(frame.body);
          addNotification(notification);
          qc.invalidateQueries({ queryKey: ['notifications', userId] });
          toast(notification.title, {
            description: notification.message,
            duration: 4000,
          });
        } catch {
          // ignore malformed frames
        }
      });
    };

    try {
      if (!client.active) {
        client.activate();
      }
    } catch (e) {
      console.warn('[NotificationSocket] STOMP activate failed:', e);
    }

    return () => {
      try {
        disconnectStomp();
      } catch {
        // ignore cleanup errors
      }
    };
  }, [userId, addNotification, qc]);
};
