import { z } from 'zod';
import { calendarDateSchema } from './commonValidators.ts';

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Project name must be at least 2 characters').max(120),
  description: z.string().trim().max(500).optional(),
  status: z.enum(['On track', 'In review', 'At risk']).optional(),
  dueDate: calendarDateSchema,
  memberIds: z.array(z.string().trim().min(1).max(120)).min(1).max(10).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
