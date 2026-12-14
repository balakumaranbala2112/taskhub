import { Router } from 'express';
import * as authController from '../controllers/authController.ts';
import { requireAuth } from '../middleware/auth.ts';
import { requireCsrf } from '../middleware/csrf.ts';
import { redisRateLimiter } from '../middleware/rateLimit.ts';
import { validateBody } from '../middleware/validate.ts';
import { asyncHandler } from '../utils/asyncHandler.ts';
import {
  changePasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
} from '../validators/authValidators.ts';

export const authRouter = Router();

authRouter.post(
  '/register',
  redisRateLimiter('auth-register', 20, 60),
  validateBody(registerSchema),
  asyncHandler(authController.register)
);

authRouter.post(
  '/login',
  redisRateLimiter('auth-login', 30, 60),
  validateBody(loginSchema),
  asyncHandler(authController.login)
);

authRouter.post(
  '/demo',
  redisRateLimiter('auth-demo', 60, 60),
  asyncHandler(authController.demo)
);

authRouter.post(
  '/refresh',
  redisRateLimiter('auth-refresh', 60, 60),
  asyncHandler(authController.refresh)
);

authRouter.post(
  '/logout',
  requireAuth,
  requireCsrf,
  asyncHandler(authController.logout)
);

authRouter.get('/me', requireAuth, asyncHandler(authController.me));

authRouter.patch(
  '/profile',
  requireAuth,
  requireCsrf,
  validateBody(profileSchema),
  asyncHandler(authController.patchProfile)
);

authRouter.post(
  '/password',
  requireAuth,
  requireCsrf,
  validateBody(changePasswordSchema),
  asyncHandler(authController.postChangePassword)
);

authRouter.delete(
  '/workspace',
  requireAuth,
  requireCsrf,
  asyncHandler(authController.removeWorkspace)
);
