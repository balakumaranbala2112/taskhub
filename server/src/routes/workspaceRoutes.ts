import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.ts';
import * as dashboardController from '../controllers/dashboardController.ts';
import * as notificationController from '../controllers/notificationController.ts';
import * as projectController from '../controllers/projectController.ts';
import * as searchController from '../controllers/searchController.ts';
import * as taskController from '../controllers/taskController.ts';
import { requireAuth } from '../middleware/auth.ts';
import { requireCsrf } from '../middleware/csrf.ts';
import { redisRateLimiter } from '../middleware/rateLimit.ts';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { objectIdParamSchema } from '../validators/commonValidators.ts';
import { createProjectSchema, updateProjectSchema } from '../validators/projectValidators.ts';
import {
  commentSchema,
  createTaskSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validators/taskValidators.ts';

export const workspaceRouter = Router();

workspaceRouter.use(requireAuth, requireCsrf);

// Dashboard
workspaceRouter.get('/dashboard', asyncHandler(dashboardController.getDashboard));

// Tasks
workspaceRouter.get('/tasks', validateQuery(taskQuerySchema), asyncHandler(taskController.list));
workspaceRouter.post(
  '/tasks',
  redisRateLimiter('write-tasks', 60, 60),
  validateBody(createTaskSchema),
  asyncHandler(taskController.create)
);
workspaceRouter.get(
  '/tasks/:id',
  validateParams(objectIdParamSchema),
  asyncHandler(taskController.getById)
);
workspaceRouter.patch(
  '/tasks/:id',
  validateParams(objectIdParamSchema),
  validateBody(updateTaskSchema),
  asyncHandler(taskController.update)
);
workspaceRouter.delete(
  '/tasks/:id',
  validateParams(objectIdParamSchema),
  asyncHandler(taskController.remove)
);
workspaceRouter.post(
  '/tasks/:id/comments',
  validateParams(objectIdParamSchema),
  validateBody(commentSchema),
  asyncHandler(taskController.addComment)
);

// Projects
workspaceRouter.get('/projects', asyncHandler(projectController.list));
workspaceRouter.get(
  '/projects/:id',
  validateParams(objectIdParamSchema),
  asyncHandler(projectController.getById)
);
workspaceRouter.post(
  '/projects',
  redisRateLimiter('write-projects', 30, 60),
  validateBody(createProjectSchema),
  asyncHandler(projectController.create)
);
workspaceRouter.patch(
  '/projects/:id',
  validateParams(objectIdParamSchema),
  validateBody(updateProjectSchema),
  asyncHandler(projectController.update)
);
workspaceRouter.delete(
  '/projects/:id',
  validateParams(objectIdParamSchema),
  asyncHandler(projectController.remove)
);

// Analytics & Activity
workspaceRouter.get('/analytics', asyncHandler(analyticsController.getAnalytics));

// Command Palette Search
workspaceRouter.get('/search', asyncHandler(searchController.search));

// Notifications
workspaceRouter.get('/notifications', asyncHandler(notificationController.list));
workspaceRouter.post('/notifications/read', asyncHandler(notificationController.markAllRead));
