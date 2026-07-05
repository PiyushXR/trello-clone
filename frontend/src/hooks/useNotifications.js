import { useCallback, useEffect, useState } from 'react';
import { notificationApi } from '../api/notification.api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/helpers';

/**
 * Fetches the user's notifications on mount and keeps them in sync
 * with real-time events pushed over the socket connection.
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { notifications: liveNotifications } = useSocket();
  const { toast } = useToast();

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await notificationApi.getAll({ limit: 20 });
      setNotifications(data.data.notifications);
      setUnreadCount(data.data.unreadCount);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Merge newly-arrived socket notifications into local state
  useEffect(() => {
    if (liveNotifications.length === 0) return;
    setNotifications((prev) => {
      const existingIds = new Set(prev.map((n) => n._id));
      const fresh = liveNotifications.filter((n) => !existingIds.has(n._id));
      return fresh.length ? [...fresh, ...prev] : prev;
    });
    setUnreadCount((prev) => prev + liveNotifications.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveNotifications]);

  const markAsRead = useCallback(async (id) => {
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
    try {
      await notificationApi.markAsRead(id);
    } catch {
      // Non-critical: local optimistic state remains; a refresh will resync.
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    try {
      await notificationApi.markAllAsRead();
    } catch {
      // Non-critical
    }
  }, []);

  return { notifications, unreadCount, isLoading, markAsRead, markAllAsRead, refetch: fetchNotifications };
};
