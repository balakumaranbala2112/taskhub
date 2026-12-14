import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  createProject,
  deleteProject,
  getProjectById,
  listProjectsWithStats,
  updateProject,
} from '../services/projectService.ts';
import type { CreateProjectInput, UpdateProjectInput } from '../validators/projectValidators.ts';

function getActor(req: AuthenticatedRequest) {
  return {
    actorId: req.user!.id,
    actorName: req.user!.name,
    actorAvatar: req.user!.avatar,
  };
}

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { projects, cacheHit } = await listProjectsWithStats(req.user!.id);
  res.setHeader('X-Cache', cacheHit ? 'HIT' : 'MISS');
  res.json({ projects });
}

export async function getById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const project = await getProjectById(req.user!.id, String(req.params.id));
  res.json({ project });
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const project = await createProject(
    req.user!.id,
    req.body as CreateProjectInput,
    getActor(req)
  );
  res.status(201).json({ project });
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const project = await updateProject(
    req.user!.id,
    String(req.params.id),
    req.body as UpdateProjectInput,
    getActor(req)
  );
  res.json({ project });
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  await deleteProject(req.user!.id, String(req.params.id), getActor(req));
  res.json({ ok: true });
}
