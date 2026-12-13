import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { getNotifications, markNotificationsRead } from '../services/notificationService.ts';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const data = await getNotifications(req.user!.id);
  res.json(data);
}

export async function markAllRead(req: AuthenticatedRequest, res: Response): Promise<void> {
  await markNotificationsRead(req.user!.id);
  res.json({ ok: true });
}
