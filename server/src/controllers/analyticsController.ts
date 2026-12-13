import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { getAnalyticsSummary } from '../services/analyticsService.ts';

export async function getAnalytics(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { payload, cacheHit } = await getAnalyticsSummary(req.user!.id);
  res.setHeader('X-Cache', cacheHit ? 'HIT' : 'MISS');
  res.json(payload);
}
