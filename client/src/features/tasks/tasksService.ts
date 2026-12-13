import { apiRequest } from '../../lib/apiClient';
import type { Subtask, TaskItem, TaskPriority, TaskStatus } from '../../types';

export const tasksService = {
  getTasks(params?: { status?: string; projectId?: string; search?: string }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set('status', params.status);
    if (params?.projectId) qs.set('projectId', params.projectId);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<{ tasks: TaskItem[] }>(`/api/tasks${suffix}`);
  },

  getTask(taskId: string) {
    return apiRequest<{ task: TaskItem }>(`/api/tasks/${encodeURIComponent(taskId)}`);
  },

  createTask(input: {
    title: string;
    description?: string;
    projectId: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate: string;
    assigneeId?: string;
  }) {
    return apiRequest<{ task: TaskItem }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateTask(
    taskId: string,
    input: {
      title?: string;
      description?: string;
      projectId?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string;
      assigneeId?: string;
      subtasks?: Subtask[];
    }
  ) {
    return apiRequest<{ task: TaskItem }>(`/api/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  deleteTask(taskId: string) {
    return apiRequest<{ ok: boolean }>(`/api/tasks/${encodeURIComponent(taskId)}`, {
      method: 'DELETE',
    });
  },

  addTaskComment(taskId: string, text: string) {
    return apiRequest<{ task: TaskItem }>(
      `/api/tasks/${encodeURIComponent(taskId)}/comments`,
      { method: 'POST', body: JSON.stringify({ text }) }
    );
  },
};
