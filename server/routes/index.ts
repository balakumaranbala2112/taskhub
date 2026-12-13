import { Router } from 'express';
import { checkRedisHealth } from '../config/redis.ts';
import { isMongoConnected } from '../config/db.ts';
import { notFoundHandler } from '../middleware/errorHandler.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import { authRouter } from './authRoutes.ts';
import { workspaceRouter } from './workspaceRoutes.ts';

export const apiRouter = Router();

apiRouter.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const mongoOk = isMongoConnected();
    const redisHealth = await checkRedisHealth();
    const healthy = mongoOk && redisHealth.healthy;

    res.status(healthy ? 200 : 503).json({
      status: healthy ? 'ok' : 'degraded',
      database: mongoOk ? 'mongodb' : 'disconnected',
      redis: redisHealth.mode,
      redisHealthy: redisHealth.healthy,
    });
  })
);

apiRouter.use('/auth', authRouter);
apiRouter.use('/', workspaceRouter);
apiRouter.use(notFoundHandler);
