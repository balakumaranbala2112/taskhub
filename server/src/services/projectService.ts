import mongoose from 'mongoose';
import { ProjectModel, type ProjectStatus } from '../models/Project.ts';
import { TaskModel } from '../models/Task.ts';
import { AppError } from '../utils/AppError.ts';
import { recordActivity } from './activityService.ts';
import { cacheGet, cacheSet, invalidateUserCache } from './cacheService.ts';

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate: string;
  memberIds: string[];
  ownerId: string;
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

export async function createProject(
  ownerId: string,
  input: {
    name: string;
    description?: string;
    status?: ProjectStatus;
    dueDate: string;
    memberIds?: string[];
  },
  actor?: ActorInfo
): Promise<ProjectSummary> {
  const memberIds =
    input.memberIds && input.memberIds.length > 0 ? input.memberIds : ['member-alex'];

  const doc = await ProjectModel.create({
    name: input.name.trim(),
    description: (input.description ?? '').trim(),
    status: input.status ?? 'On track',
    dueDate: input.dueDate,
    memberIds,
    ownerId,
  });

  const project = toProjectRecord(doc);

  if (actor) {
    await recordActivity(ownerId, {
      ...actor,
      message: `${actor.actorName.split(' ')[0]} launched project ${project.name}`,
      projectId: project.id,
    });
    await invalidateUserCache(ownerId);
  }

  return {
    ...project,
    completedTasks: 0,
    totalTasks: 0,
  };
}

export async function updateProject(
  ownerId: string,
  projectId: string,
  updates: Partial<Pick<ProjectRecord, 'name' | 'description' | 'status' | 'dueDate' | 'memberIds'>>
): Promise<ProjectRecord> {
  if (!mongoose.isValidObjectId(projectId)) {
    throw AppError.notFound('Project not found');
  }

  const doc = await ProjectModel.findOneAndUpdate(
    { _id: projectId, ownerId },
    { $set: updates },
    { new: true }
  ).lean();

  if (!doc) {
    throw AppError.notFound('Project not found');
  }

  await invalidateUserCache(ownerId);
  return toProjectRecord(doc);
}

export async function deleteProject(ownerId: string, projectId: string): Promise<void> {
  if (!mongoose.isValidObjectId(projectId)) {
    throw AppError.notFound('Project not found');
  }

  const result = await ProjectModel.deleteOne({ _id: projectId, ownerId });
  if (!result.deletedCount) {
    throw AppError.notFound('Project not found');
  }

  await TaskModel.deleteMany({ ownerId, projectId });
  await invalidateUserCache(ownerId);
}
