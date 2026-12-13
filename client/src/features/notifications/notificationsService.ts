import { apiRequest } from '../../lib/apiClient';
import type { NotificationItem } from '../../types';

export const notificationsService = {
  getNotifications() {
    return apiRequest<{ unreadCount: number; items: NotificationItem[] }>('/api/notifications');
  },

  markNotificationsRead() {
    return apiRequest<{ ok: boolean }>('/api/notifications/read', {
      method: 'POST',
    });
  },
};
