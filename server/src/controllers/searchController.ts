import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { searchWorkspace } from '../services/searchService.ts';

export async function search(req: AuthenticatedRequest, res: Response): Promise<void> {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const save = req.query.save === 'true';
  const results = await searchWorkspace(req.user!.id, q, save);
  res.json(results);
}
