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
  TaskQueryInput,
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
  const query = req.query as unknown as TaskQueryInput;
  const result = await queryTasks(req.user!.id, query);

  if (result.cacheable) {
    res.setHeader('X-Cache', result.cacheHit ? 'HIT' : 'MISS');
  }
  res.json({
    tasks: result.tasks,
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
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
  await deleteTask(req.user!.id, String(req.params.id), getActor(req));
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
