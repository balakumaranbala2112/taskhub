import { getRecentSearches, pushRecentSearch } from './cacheService.ts';
import { listProjects } from './projectService.ts';
import { listTasks } from './taskService.ts';

export async function searchWorkspace(userId: string, query: string, save: boolean) {
  const trimmed = query.trim();
  if (save && trimmed) {
    await pushRecentSearch(userId, trimmed);
  }

  const [tasks, projects, recentSearches] = await Promise.all([
    listTasks(userId),
    listProjects(userId),
    getRecentSearches(userId),
  ]);

  const lower = trimmed.toLowerCase();
  const matchedTasks = lower
    ? tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(lower) ||
          t.code.toLowerCase().includes(lower) ||
          t.priority.toLowerCase().includes(lower) ||
          t.status.toLowerCase().includes(lower)
      )
    : tasks.slice(0, 5);

  const matchedProjects = lower
    ? projects.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) || p.description.toLowerCase().includes(lower)
      )
    : projects;

  return {
    tasks: matchedTasks.slice(0, 8),
    projects: matchedProjects.slice(0, 5),
    recentSearches,
  };
}
