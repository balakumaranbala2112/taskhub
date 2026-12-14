import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { ProjectModel } from '../models/Project.ts';
import {
  TaskModel,
  type ISubtask,
  type ITaskComment,
  type TaskPriority,
  type TaskStatus,
} from '../models/Task.ts';
import { AppError } from '../utils/AppError.ts';
import { recordActivity } from './activityService.ts';
import { cacheGet, cacheSet, invalidateUserCache } from './cacheService.ts';
import type { ActorInfo } from './projectService.ts';
import { assertWorkspaceAssignee, getWorkspaceByOwner } from './workspaceService.ts';
import type { TaskQueryInput } from '../validators/taskValidators.ts';

export interface TaskRecord {
  id: string;
  code: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  ownerId: string;
  workspaceId: string;
  subtasks: ISubtask[];
  comments: ITaskComment[];
  completedAt: string | null;
  createdAt: string;
}

function toTaskRecord(doc: {
  _id: unknown;
  code: string;
  title: string;
  description: string;
  projectId: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  ownerId: string;
  workspaceId?: string;
  subtasks?: ISubtask[];
  comments?: ITaskComment[];
  completedAt?: string | null;
  createdAt?: Date;
}): TaskRecord {
  return {
    id: String(doc._id),
    code: doc.code,
    title: doc.title,
    description: doc.description,
    projectId: doc.projectId,
    status: doc.status,
    priority: doc.priority,
    dueDate: doc.dueDate,
    assigneeId: doc.assigneeId,
    ownerId: doc.ownerId,
    workspaceId: doc.workspaceId ?? '',
    subtasks: doc.subtasks ?? [],
    comments: doc.comments ?? [],
    completedAt: doc.completedAt ?? null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

async function ensureOwnedProject(ownerId: string, projectId: string): Promise<void> {
  if (!mongoose.isValidObjectId(projectId)) {
    throw AppError.badRequest(
      'Selected project does not exist.',
      undefined,
      'INVALID_PROJECT',
      [{ field: 'projectId', message: 'Selected project does not exist' }]
    );
  }
  const exists = await ProjectModel.exists({ _id: projectId, ownerId });
  if (!exists) {
    throw AppError.badRequest(
      'Selected project does not exist in your workspace.',
      undefined,
      'INVALID_PROJECT',
      [{ field: 'projectId', message: 'Selected project does not belong to your workspace' }]
    );
  }
}

async function generateNextTaskCode(ownerId: string): Promise<string> {
  const existingCodes = await TaskModel.find({ ownerId }).select('code').lean();
  let maxNum = 100;
  for (const item of existingCodes) {
    const match = /^TH-(\d+)$/.exec(item.code);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `TH-${maxNum + 1}`;
}

export async function listTasks(ownerId: string): Promise<TaskRecord[]> {
  const docs = await TaskModel.find({ ownerId }).sort({ createdAt: 1 }).lean();
  return docs.map(toTaskRecord);
}

const PRIORITY_RANK: Record<TaskPriority, number> = {
  Overdue: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

export async function queryTasks(
  ownerId: string,
  filters: TaskQueryInput
): Promise<{
  tasks: TaskRecord[];
  total: number;
  page: number;
  limit: number;
  cacheHit: boolean;
  cacheable: boolean;
}> {
  const isDefaultQuery =
    !filters.status &&
    !filters.priority &&
    !filters.projectId &&
    !filters.assigneeId &&
    !filters.search &&
    !filters.sortBy &&
    !filters.page &&
    !filters.limit;

  const cacheKey = `taskhub:cache:${ownerId}:tasks`;
  if (isDefaultQuery) {
    const cached = await cacheGet<{ tasks: TaskRecord[]; total: number }>(cacheKey);
    if (cached) {
      return {
        tasks: cached.tasks,
        total: cached.total,
        page: 1,
        limit: cached.tasks.length || 200,
        cacheHit: true,
        cacheable: true,
      };
    }
  }

  const mongoFilter: Record<string, unknown> = { ownerId };
  if (filters.status) mongoFilter.status = filters.status;
  if (filters.priority) mongoFilter.priority = filters.priority;
  if (filters.projectId) mongoFilter.projectId = filters.projectId;
  if (filters.assigneeId) mongoFilter.assigneeId = filters.assigneeId;

  if (filters.search) {
    const escaped = filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    mongoFilter.$or = [{ title: regex }, { code: regex }, { description: regex }];
  }

  const sortOrder = filters.sortOrder === 'desc' ? -1 : 1;
  const sortField = filters.sortBy ?? 'createdAt';
  const sortSpec: Record<string, 1 | -1> =
    sortField === 'priority' ? { createdAt: 1 } : { [sortField]: sortOrder, createdAt: 1 };

  const docs = await TaskModel.find(mongoFilter).sort(sortSpec).lean();
  let tasks = docs.map(toTaskRecord);

  if (sortField === 'priority') {
    tasks = tasks.sort((a, b) => (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]) * sortOrder);
  }

  const total = tasks.length;
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 200;
  if (filters.page !== undefined || filters.limit !== undefined) {
    const offset = (page - 1) * limit;
    tasks = tasks.slice(offset, offset + limit);
  }

  if (isDefaultQuery) {
    await cacheSet(ownerId, cacheKey, { tasks, total }, 45);
  }

  return { tasks, total, page, limit, cacheHit: false, cacheable: isDefaultQuery };
}

export async function getTaskById(ownerId: string, taskId: string): Promise<TaskRecord> {
  if (!mongoose.isValidObjectId(taskId)) {
    throw AppError.notFound('Task not found');
  }
  const doc = await TaskModel.findOne({ _id: taskId, ownerId }).lean();
  if (!doc) {
    throw AppError.notFound('Task not found');
  }
  return toTaskRecord(doc);
}

export async function createTask(
  ownerId: string,
  input: {
    code?: string;
    title: string;
    description?: string;
    projectId: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate: string;
    assigneeId?: string;
    subtasks?: ISubtask[];
    comments?: ITaskComment[];
    completedAt?: string | null;
  },
  actor: ActorInfo
): Promise<TaskRecord> {
  await ensureOwnedProject(ownerId, input.projectId);

  const targetAssigneeId = input.assigneeId ?? ownerId;
  const workspace = await assertWorkspaceAssignee(ownerId, targetAssigneeId);

  const code = input.code ?? (await generateNextTaskCode(ownerId));
  const status: TaskStatus = input.status ?? 'To Do';
  const completedAt =
    input.completedAt !== undefined
      ? input.completedAt
      : status === 'Completed'
        ? new Date().toISOString()
        : null;

  const doc = await TaskModel.create({
    code,
    title: input.title.trim(),
    description: (input.description ?? '').trim(),
    projectId: input.projectId,
    status,
    priority: input.priority ?? 'Medium',
    dueDate: input.dueDate,
    assigneeId: targetAssigneeId,
    ownerId,
    workspaceId: workspace.id,
    subtasks: input.subtasks ?? [],
    comments: input.comments ?? [],
    completedAt,
  });

  const task = toTaskRecord(doc);

  await recordActivity(ownerId, {
    workspaceId: workspace.id,
    ...actor,
    message: `${actor.actorName.split(' ')[0]} created ${task.title}`,
    taskId: task.id,
    projectId: task.projectId,
  });
  await invalidateUserCache(ownerId);

  return task;
}

export async function updateTask(
  ownerId: string,
  taskId: string,
  updates: Partial<
    Pick<
      TaskRecord,
      'title' | 'description' | 'projectId' | 'status' | 'priority' | 'dueDate' | 'assigneeId' | 'subtasks' | 'completedAt'
    >
  >,
  actor: ActorInfo
): Promise<TaskRecord> {
  const previous = await getTaskById(ownerId, taskId);

  if (updates.projectId && updates.projectId !== previous.projectId) {
    await ensureOwnedProject(ownerId, updates.projectId);
  }

  if (updates.assigneeId && updates.assigneeId !== previous.assigneeId) {
    await assertWorkspaceAssignee(ownerId, updates.assigneeId);
  }

  const patch: Record<string, unknown> = { ...updates };
  if (updates.status === 'Completed' && updates.completedAt === undefined) {
    patch.completedAt = new Date().toISOString();
  } else if (updates.status && updates.status !== 'Completed') {
    patch.completedAt = null;
  }

  const doc = await TaskModel.findOneAndUpdate(
    { _id: taskId, ownerId },
    { $set: patch },
    { returnDocument: 'after' }
  ).lean();

  if (!doc) {
    throw AppError.notFound('Task not found');
  }

  const updated = toTaskRecord(doc);
  const workspace = await getWorkspaceByOwner(ownerId);

  if (workspace && updates.status && updates.status !== previous.status) {
    const verb = updates.status === 'Completed' ? 'completed' : `moved to ${updates.status}:`;
    await recordActivity(ownerId, {
      workspaceId: workspace.id,
      ...actor,
      message: `${actor.actorName.split(' ')[0]} ${verb} ${updated.title}`,
      taskId: updated.id,
      projectId: updated.projectId,
    });
  }

  await invalidateUserCache(ownerId);
  return updated;
}

export async function addTaskComment(
  ownerId: string,
  taskId: string,
  comment: Omit<ITaskComment, 'id' | 'createdAt'>,
  actor: ActorInfo
): Promise<TaskRecord> {
  if (!mongoose.isValidObjectId(taskId)) {
    throw AppError.notFound('Task not found');
  }

  const newComment: ITaskComment = {
    ...comment,
    id: `cm-${crypto.randomBytes(6).toString('hex')}`,
    createdAt: new Date().toISOString(),
  };

  const doc = await TaskModel.findOneAndUpdate(
    { _id: taskId, ownerId },
    { $push: { comments: newComment } },
    { returnDocument: 'after' }
  ).lean();

  if (!doc) {
    throw AppError.notFound('Task not found');
  }

  const updated = toTaskRecord(doc);
  const workspace = await getWorkspaceByOwner(ownerId);

  if (workspace) {
    await recordActivity(ownerId, {
      workspaceId: workspace.id,
      ...actor,
      message: `${actor.actorName.split(' ')[0]} commented on ${updated.title}`,
      taskId: updated.id,
      projectId: updated.projectId,
    });
  }

  await invalidateUserCache(ownerId);
  return updated;
}

export async function deleteTask(
  ownerId: string,
  taskId: string,
  actor?: ActorInfo
): Promise<void> {
  if (!mongoose.isValidObjectId(taskId)) {
    throw AppError.notFound('Task not found');
  }
  const existing = await TaskModel.findOne({ _id: taskId, ownerId }).lean();
  if (!existing) {
    throw AppError.notFound('Task not found');
  }

  const result = await TaskModel.deleteOne({ _id: taskId, ownerId });
  if (!result.deletedCount) {
    throw AppError.notFound('Task not found');
  }

  const workspace = await getWorkspaceByOwner(ownerId);
  if (workspace && actor) {
    await recordActivity(ownerId, {
      workspaceId: workspace.id,
      ...actor,
      message: `${actor.actorName.split(' ')[0]} deleted ${existing.title}`,
      projectId: existing.projectId,
    });
  }

  await invalidateUserCache(ownerId);
}
