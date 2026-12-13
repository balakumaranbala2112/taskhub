import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { getDashboardSummary } from '../services/dashboardService.ts';

export async function getDashboard(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { payload, cacheHit } = await getDashboardSummary(req.user!.id);
  res.setHeader('X-Cache', cacheHit ? 'HIT' : 'MISS');
  res.json(payload);
}
