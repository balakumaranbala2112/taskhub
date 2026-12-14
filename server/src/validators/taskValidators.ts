import { z } from 'zod';
import { calendarDateSchema } from './commonValidators.ts';

export const subtaskSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1, 'Subtask title is required').max(200),
  completed: z.boolean(),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(200),
  description: z.string().trim().max(2000).optional(),
  projectId: z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'Valid project is required'),
  status: z.enum(['To Do', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['High', 'Medium', 'Low', 'Overdue']).optional(),
  dueDate: calendarDateSchema,
  assigneeId: z.string().trim().min(1).max(120).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title cannot be empty').max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  projectId: z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'Invalid project identifier').optional(),
  status: z.enum(['To Do', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['High', 'Medium', 'Low', 'Overdue']).optional(),
  dueDate: calendarDateSchema.optional(),
  assigneeId: z.string().trim().min(1).max(120).optional(),
  subtasks: z.array(subtaskSchema).max(50).optional(),
});

export const commentSchema = z.object({
  text: z.string().trim().min(1, 'Comment cannot be empty').max(1000),
});

export const taskQuerySchema = z.object({
  status: z.enum(['To Do', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['High', 'Medium', 'Low', 'Overdue']).optional(),
  projectId: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid project filter').optional(),
  assigneeId: z.string().trim().min(1).max(120).optional(),
  search: z.string().trim().max(120).optional(),
  sortBy: z.enum(['dueDate', 'createdAt', 'priority', 'title', 'status']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().min(1).max(1000).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type AddCommentInput = z.infer<typeof commentSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
