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
    subtasks: doc.subtasks ?? [],
    comments: doc.comments ?? [],
    completedAt: doc.completedAt ?? null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

async function ensureOwnedProject(ownerId: string, projectId: string): Promise<void> {
  if (!mongoose.isValidObjectId(projectId)) {
    throw AppError.badRequest('Selected project does not exist.');
  }
  const exists = await ProjectModel.exists({ _id: projectId, ownerId });
  if (!exists) {
    throw AppError.badRequest('Selected project does not exist in your workspace.');
  }
}

async function generateNextTaskCode(ownerId: string): Promise<string> {
  const existingCodes = await TaskModel.find({ ownerId }).select('code').lean();
  let maxNum = 140;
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

export async function queryTasks(
  ownerId: string,
  filters: { status?: string; projectId?: string; search?: string }
): Promise<{ tasks: TaskRecord[]; cacheHit: boolean; cacheable: boolean }> {
  const statusFilter = filters.status?.trim() ?? '';
  const projectFilter = filters.projectId?.trim() ?? '';
  const searchFilter = filters.search?.trim().toLowerCase() ?? '';
  const isDefaultQuery = !statusFilter && !projectFilter && !searchFilter;

  const cacheKey = `taskhub:cache:${ownerId}:tasks`;
  if (isDefaultQuery) {
    const cached = await cacheGet<{ tasks: TaskRecord[] }>(cacheKey);
    if (cached) {
      return { tasks: cached.tasks, cacheHit: true, cacheable: true };
    }
  }

  let tasks = await listTasks(ownerId);
  if (statusFilter) tasks = tasks.filter((t) => t.status === statusFilter);
  if (projectFilter) tasks = tasks.filter((t) => t.projectId === projectFilter);
  if (searchFilter) {
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(searchFilter) ||
        t.code.toLowerCase().includes(searchFilter) ||
        t.description.toLowerCase().includes(searchFilter)
    );
  }

  if (isDefaultQuery) {
    await cacheSet(ownerId, cacheKey, { tasks }, 45);
  }

  return { tasks, cacheHit: false, cacheable: isDefaultQuery };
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
  actor?: ActorInfo
): Promise<TaskRecord> {
  await ensureOwnedProject(ownerId, input.projectId);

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
    assigneeId: input.assigneeId ?? 'member-alex',
    ownerId,
    subtasks: input.subtasks ?? [],
    comments: input.comments ?? [],
    completedAt,
  });

  const task = toTaskRecord(doc);

  if (actor) {
    await recordActivity(ownerId, {
      ...actor,
      message: `${actor.actorName.split(' ')[0]} created ${task.title}`,
      taskId: task.id,
      projectId: task.projectId,
    });
    await invalidateUserCache(ownerId);
  }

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
  actor?: ActorInfo
): Promise<TaskRecord> {
  const previous = await getTaskById(ownerId, taskId);

  if (updates.projectId && updates.projectId !== previous.projectId) {
    await ensureOwnedProject(ownerId, updates.projectId);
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
    { new: true }
  ).lean();

  if (!doc) {
    throw AppError.notFound('Task not found');
  }

  const updated = toTaskRecord(doc);

  if (actor && updates.status && updates.status !== previous.status) {
    const verb = updates.status === 'Completed' ? 'completed' : `moved to ${updates.status}:`;
    await recordActivity(ownerId, {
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
  actor?: ActorInfo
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
    { new: true }
  ).lean();

  if (!doc) {
    throw AppError.notFound('Task not found');
  }

  const updated = toTaskRecord(doc);

  if (actor) {
    await recordActivity(ownerId, {
      ...actor,
      message: `${actor.actorName.split(' ')[0]} commented on ${updated.title}`,
      taskId: updated.id,
      projectId: updated.projectId,
    });
  }

  await invalidateUserCache(ownerId);
  return updated;
}

export async function deleteTask(ownerId: string, taskId: string): Promise<void> {
  if (!mongoose.isValidObjectId(taskId)) {
    throw AppError.notFound('Task not found');
  }
  const result = await TaskModel.deleteOne({ _id: taskId, ownerId });
  if (!result.deletedCount) {
    throw AppError.notFound('Task not found');
  }
  await invalidateUserCache(ownerId);
}
