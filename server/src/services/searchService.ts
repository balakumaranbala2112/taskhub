import { ProjectModel } from '../models/Project.ts';
import { TaskModel } from '../models/Task.ts';
import { getRecentSearches, pushRecentSearch } from './cacheService.ts';

export async function searchWorkspace(userId: string, query: string, save: boolean) {
  const trimmed = query.trim();
  if (save && trimmed) {
    await pushRecentSearch(userId, trimmed);
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = trimmed ? new RegExp(escaped, 'i') : null;

  const [taskDocs, projectDocs, recentSearches] = await Promise.all([
    TaskModel.find(
      regex
        ? {
            ownerId: userId,
            $or: [{ title: regex }, { code: regex }, { priority: regex }, { status: regex }],
          }
        : { ownerId: userId }
    )
      .sort({ createdAt: -1 })
      .limit(regex ? 8 : 5)
      .lean(),
    ProjectModel.find(
      regex
        ? {
            ownerId: userId,
            $or: [{ name: regex }, { description: regex }],
          }
        : { ownerId: userId }
    )
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    getRecentSearches(userId),
  ]);

  return {
    tasks: taskDocs.map((d) => ({
      id: String(d._id),
      code: d.code,
      title: d.title,
      description: d.description,
      projectId: d.projectId,
      status: d.status,
      priority: d.priority,
      dueDate: d.dueDate,
      assigneeId: d.assigneeId,
      ownerId: d.ownerId,
      workspaceId: d.workspaceId,
      subtasks: d.subtasks ?? [],
      comments: d.comments ?? [],
      completedAt: d.completedAt ?? null,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
    })),
    projects: projectDocs.map((d) => ({
      id: String(d._id),
      name: d.name,
      description: d.description,
      status: d.status,
      dueDate: d.dueDate,
      memberIds: d.memberIds ?? [],
      ownerId: d.ownerId,
      workspaceId: d.workspaceId,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : new Date().toISOString(),
    })),
    recentSearches,
  };
}
