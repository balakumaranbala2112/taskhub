import { ActivityModel } from '../models/Activity.ts';
import { ProjectModel } from '../models/Project.ts';
import { TaskModel } from '../models/Task.ts';
import { WorkspaceModel } from '../models/Workspace.ts';

export interface ActivityRecord {
  id: string;
  ownerId: string;
  workspaceId: string;
  actorId: string;
  actorName: string;
  actorAvatar: string;
  message: string;
  taskId?: string;
  projectId?: string;
  createdAt: string;
}

export async function listActivities(ownerId: string, limit = 20): Promise<ActivityRecord[]> {
  const docs = await ActivityModel.find({ ownerId }).sort({ createdAt: -1 }).limit(limit).lean();
  return docs.map((d) => ({
    id: String(d._id),
    ownerId: d.ownerId,
    workspaceId: d.workspaceId,
    actorId: d.actorId,
    actorName: d.actorName,
    actorAvatar: d.actorAvatar,
    message: d.message,
    taskId: d.taskId,
    projectId: d.projectId,
    createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
  }));
}

export async function recordActivity(
  ownerId: string,
  input: {
    workspaceId: string;
    actorId: string;
    actorName: string;
    actorAvatar: string;
    message: string;
    taskId?: string;
    projectId?: string;
    createdAt?: string;
  }
): Promise<ActivityRecord> {
  const doc = await ActivityModel.create({
    ownerId,
    workspaceId: input.workspaceId,
    actorId: input.actorId,
    actorName: input.actorName,
    actorAvatar: input.actorAvatar,
    message: input.message,
    taskId: input.taskId,
    projectId: input.projectId,
    ...(input.createdAt ? { createdAt: new Date(input.createdAt) } : {}),
  });

  return {
    id: String(doc._id),
    ownerId: doc.ownerId,
    workspaceId: doc.workspaceId,
    actorId: doc.actorId,
    actorName: doc.actorName,
    actorAvatar: doc.actorAvatar,
    message: doc.message,
    taskId: doc.taskId,
    projectId: doc.projectId,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function clearWorkspaceData(ownerId: string): Promise<void> {
  await Promise.all([
    TaskModel.deleteMany({ ownerId }),
    ProjectModel.deleteMany({ ownerId }),
    ActivityModel.deleteMany({ ownerId }),
    WorkspaceModel.updateOne({ ownerId }, { $set: { seeded: false } }),
  ]);
}
