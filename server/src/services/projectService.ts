import mongoose from 'mongoose';
import { ProjectModel, type ProjectStatus } from '../models/Project.ts';
import { TaskModel } from '../models/Task.ts';
import { AppError } from '../utils/AppError.ts';
import { recordActivity } from './activityService.ts';
import { cacheGet, cacheSet, invalidateUserCache } from './cacheService.ts';
import { assertWorkspaceMembers, getWorkspaceByOwner } from './workspaceService.ts';

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds: string[];
  ownerId: string;
  workspaceId: string;
  createdAt: string;
}

export interface ProjectSummary extends ProjectRecord {
  completedTasks: number;
  totalTasks: number;
}

export interface ActorInfo {
  actorId: string;
  actorName: string;
  actorAvatar: string;
}

function toProjectRecord(doc: {
  _id: unknown;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds?: string[];
  ownerId: string;
  workspaceId?: string;
  createdAt?: Date;
}): ProjectRecord {
  return {
    id: String(doc._id),
    name: doc.name,
    description: doc.description,
    status: doc.status,
    dueDate: doc.dueDate,
    memberIds: doc.memberIds ?? [],
    ownerId: doc.ownerId,
    workspaceId: doc.workspaceId ?? '',
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

export async function listProjects(ownerId: string): Promise<ProjectRecord[]> {
  const docs = await ProjectModel.find({ ownerId }).sort({ createdAt: 1 }).lean();
  return docs.map(toProjectRecord);
}

export async function listProjectsWithStats(
  ownerId: string
): Promise<{ projects: ProjectSummary[]; cacheHit: boolean }> {
  const cacheKey = `taskhub:cache:${ownerId}:projects`;
  const cached = await cacheGet<{ projects: ProjectSummary[] }>(cacheKey);
  if (cached) {
    return { projects: cached.projects, cacheHit: true };
  }

  const [projects, tasks] = await Promise.all([
    listProjects(ownerId),
    TaskModel.find({ ownerId }).select('projectId status').lean(),
  ]);

  const enriched: ProjectSummary[] = projects.map((project) => {
    const projectTasks = tasks.filter((t) => t.projectId === project.id);
    const completedTasks = projectTasks.filter((t) => t.status === 'Completed').length;
    return {
      ...project,
      completedTasks,
      totalTasks: projectTasks.length,
    };
  });

  await cacheSet(ownerId, cacheKey, { projects: enriched }, 45);
  return { projects: enriched, cacheHit: false };
}

export async function getProjectById(ownerId: string, projectId: string): Promise<ProjectSummary> {
  if (!mongoose.isValidObjectId(projectId)) {
    throw AppError.notFound('Project not found');
  }
  const doc = await ProjectModel.findOne({ _id: projectId, ownerId }).lean();
  if (!doc) {
    throw AppError.notFound('Project not found');
  }
  const tasks = await TaskModel.find({ ownerId, projectId }).select('status').lean();
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  return {
    ...toProjectRecord(doc),
    completedTasks,
    totalTasks: tasks.length,
  };
}

export async function createProject(
  ownerId: string,
  input: {
    name: string;
    description?: string;
    status?: ProjectStatus;
    dueDate: string;
    memberIds?: string[];
  },
  actor: ActorInfo
): Promise<ProjectSummary> {
  const memberIds =
    input.memberIds && input.memberIds.length > 0 ? Array.from(new Set(input.memberIds)) : [ownerId];

  const workspace = await assertWorkspaceMembers(ownerId, memberIds);

  const doc = await ProjectModel.create({
    name: input.name.trim(),
    description: (input.description ?? '').trim(),
    status: input.status ?? 'On track',
    dueDate: input.dueDate,
    memberIds,
    ownerId,
    workspaceId: workspace.id,
  });

  const project = toProjectRecord(doc);

  await recordActivity(ownerId, {
    workspaceId: workspace.id,
    ...actor,
    message: `${actor.actorName.split(' ')[0]} created project ${project.name}`,
    projectId: project.id,
  });
  await invalidateUserCache(ownerId);

  return {
    ...project,
    completedTasks: 0,
    totalTasks: 0,
  };
}

export async function updateProject(
  ownerId: string,
  projectId: string,
  updates: Partial<Pick<ProjectRecord, 'name' | 'description' | 'status' | 'dueDate' | 'memberIds'>>,
  actor: ActorInfo
): Promise<ProjectSummary> {
  if (!mongoose.isValidObjectId(projectId)) {
    throw AppError.notFound('Project not found');
  }

  const patch: Record<string, unknown> = {};
  if (updates.name !== undefined) patch.name = updates.name.trim();
  if (updates.description !== undefined) patch.description = updates.description.trim();
  if (updates.status !== undefined) patch.status = updates.status;
  if (updates.dueDate !== undefined) patch.dueDate = updates.dueDate;
  if (updates.memberIds !== undefined) {
    const deduped = Array.from(new Set(updates.memberIds));
    await assertWorkspaceMembers(ownerId, deduped);
    patch.memberIds = deduped;
  }

  const doc = await ProjectModel.findOneAndUpdate(
    { _id: projectId, ownerId },
    { $set: patch },
    { returnDocument: 'after' }
  ).lean();

  if (!doc) {
    throw AppError.notFound('Project not found');
  }

  const workspace = await getWorkspaceByOwner(ownerId);
  if (workspace) {
    await recordActivity(ownerId, {
      workspaceId: workspace.id,
      ...actor,
      message: `${actor.actorName.split(' ')[0]} updated project ${doc.name}`,
      projectId: String(doc._id),
    });
  }

  await invalidateUserCache(ownerId);

  const tasks = await TaskModel.find({ ownerId, projectId }).select('status').lean();
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  return {
    ...toProjectRecord(doc),
    completedTasks,
    totalTasks: tasks.length,
  };
}

export async function deleteProject(
  ownerId: string,
  projectId: string,
  actor: ActorInfo
): Promise<void> {
  if (!mongoose.isValidObjectId(projectId)) {
    throw AppError.notFound('Project not found');
  }

  const existing = await ProjectModel.findOne({ _id: projectId, ownerId }).lean();
  if (!existing) {
    throw AppError.notFound('Project not found');
  }

  const result = await ProjectModel.deleteOne({ _id: projectId, ownerId });
  if (!result.deletedCount) {
    throw AppError.notFound('Project not found');
  }

  await TaskModel.deleteMany({ ownerId, projectId });

  const workspace = await getWorkspaceByOwner(ownerId);
  if (workspace) {
    await recordActivity(ownerId, {
      workspaceId: workspace.id,
      ...actor,
      message: `${actor.actorName.split(' ')[0]} deleted project ${existing.name}`,
    });
  }

  await invalidateUserCache(ownerId);
}
