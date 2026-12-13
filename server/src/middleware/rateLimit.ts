import type { NextFunction, Request, Response } from 'express';
import { checkRateLimit } from '../services/cacheService.ts';
import { AppError } from '../utils/AppError.ts';

export function redisRateLimiter(bucketName: string, limit: number, windowSeconds: number) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
      const result = await checkRateLimit(`${bucketName}:${clientKey}`, limit, windowSeconds);

      res.setHeader('X-RateLimit-Limit', String(result.limit));
      res.setHeader('X-RateLimit-Remaining', String(result.remaining));
      res.setHeader('X-RateLimit-Reset', String(result.resetInSeconds));

      if (!result.allowed) {
        next(
          AppError.tooManyRequests('Too many requests. Please try again shortly.', {
            retryAfterSeconds: result.resetInSeconds,
          })
        );
        return;
      }
      next();
    } catch (err) {
      console.warn(
        '[RateLimit] Rate-limit check failed, allowing request:',
        err instanceof Error ? err.message : err
      );
      next();
    }
  };
}
