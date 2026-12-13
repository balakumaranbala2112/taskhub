import crypto from 'node:crypto';
import { listActivities } from './activityService.ts';
import { getNotificationsReadAt, setNotificationsReadAt } from './cacheService.ts';

export async function getNotifications(userId: string) {
  const [activities, readAt] = await Promise.all([
    listActivities(userId, 6),
    getNotificationsReadAt(userId),
  ]);

  const unreadCount = activities.filter((a) => !readAt || a.createdAt > readAt).length;
  return {
    unreadCount,
    items: activities.map((a) => ({
      id: a.id || crypto.randomBytes(4).toString('hex'),
      message: a.message,
      actorName: a.actorName,
      actorAvatar: a.actorAvatar,
      createdAt: a.createdAt,
      unread: !readAt || a.createdAt > readAt,
    })),
  };
}

export async function markNotificationsRead(userId: string): Promise<void> {
  await setNotificationsReadAt(userId, new Date().toISOString());
}
