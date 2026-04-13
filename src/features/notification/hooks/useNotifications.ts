import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../services/notificationService';
import { useNotificationStore } from '@/stores/notificationStore';
import { useEffect } from 'react';

export const useNotifications = (userId: string | undefined) => {
  const setNotifications = useNotificationStore((s) => s.setNotifications);

  const query = useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => notificationService.getMyNotifications(userId!),
    enabled: !!userId,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (query.data) setNotifications(query.data);
  }, [query.data, setNotifications]);

  return query;
};

export const useMarkNotificationRead = () => {
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: (_, id) => {
      markAsRead(id);
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};
