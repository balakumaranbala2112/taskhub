import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  addTaskComment,
  createTask,
  deleteTask,
  getTaskById,
  queryTasks,
  updateTask,
} from '../services/taskService.ts';
import type {
  AddCommentInput,
  CreateTaskInput,
  UpdateTaskInput,
} from '../validators/taskValidators.ts';

function getActor(req: AuthenticatedRequest) {
  return {
    actorId: req.user!.id,
    actorName: req.user!.name,
    actorAvatar: req.user!.avatar,
  };
}

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const projectId = typeof req.query.projectId === 'string' ? req.query.projectId : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;

  const { tasks, cacheHit, cacheable } = await queryTasks(req.user!.id, {
    status,
    projectId,
    search,
  });

  if (cacheable) {
    res.setHeader('X-Cache', cacheHit ? 'HIT' : 'MISS');
  }
  res.json({ tasks });
}

export async function getById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const task = await getTaskById(req.user!.id, String(req.params.id));
  res.json({ task });
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const task = await createTask(req.user!.id, req.body as CreateTaskInput, getActor(req));
  res.status(201).json({ task });
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const task = await updateTask(
    req.user!.id,
    String(req.params.id),
    req.body as UpdateTaskInput,
    getActor(req)
  );
  res.json({ task });
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  await deleteTask(req.user!.id, String(req.params.id));
  res.json({ ok: true });
}

export async function addComment(req: AuthenticatedRequest, res: Response): Promise<void> {
  const actor = getActor(req);
  const body = req.body as AddCommentInput;
  const task = await addTaskComment(
    req.user!.id,
    String(req.params.id),
    {
      authorId: actor.actorId,
      authorName: actor.actorName,
      authorAvatar: actor.actorAvatar,
      text: body.text,
    },
    actor
  );
  res.status(201).json({ task });
}
