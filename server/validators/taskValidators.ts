import { z } from 'zod';

export const subtaskSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(200),
  completed: z.boolean(),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(200),
  description: z.string().trim().max(2000).optional(),
  projectId: z.string().trim().min(1, 'Project is required'),
  status: z.enum(['To Do', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['High', 'Medium', 'Low', 'Overdue']).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD'),
  assigneeId: z.string().trim().min(1).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  projectId: z.string().trim().min(1).optional(),
  status: z.enum(['To Do', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['High', 'Medium', 'Low', 'Overdue']).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  assigneeId: z.string().trim().min(1).optional(),
  subtasks: z.array(subtaskSchema).max(50).optional(),
});

export const commentSchema = z.object({
  text: z.string().trim().min(1, 'Comment cannot be empty').max(1000),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type AddCommentInput = z.infer<typeof commentSchema>;
