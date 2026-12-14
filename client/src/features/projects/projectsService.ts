import { apiRequest } from '../../lib/apiClient';
import type { ProjectItem, ProjectStatus } from '../../types';

export const projectsService = {
  getProjects() {
    return apiRequest<{ projects: ProjectItem[] }>('/api/projects');
  },

  createProject(input: {
    name: string;
    description?: string;
    status?: ProjectStatus;
    dueDate: string;
    memberIds?: string[];
  }) {
    return apiRequest<{ project: ProjectItem }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateProject(
    projectId: string,
    input: {
      name?: string;
      description?: string;
      status?: ProjectStatus;
      dueDate?: string;
      memberIds?: string[];
    }
  ) {
    return apiRequest<{ project: ProjectItem }>(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  deleteProject(projectId: string) {
    return apiRequest<{ ok: boolean }>(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'DELETE',
    });
  },
};
