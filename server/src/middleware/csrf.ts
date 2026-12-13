import crypto from 'node:crypto';
import type { NextFunction, Response } from 'express';
import { AppError } from '../utils/AppError.ts';
import { CSRF_COOKIE_NAME, type AuthenticatedRequest } from './auth.ts';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function tokensMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function requireCsrf(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  if (SAFE_METHODS.has(req.method) || req.authTransport !== 'cookie') {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers['x-csrf-token'];

  if (
    typeof cookieToken !== 'string' ||
    typeof headerToken !== 'string' ||
    !cookieToken ||
    !headerToken ||
    !tokensMatch(cookieToken, headerToken)
  ) {
    next(AppError.forbidden('Invalid or missing CSRF token', 'CSRF_INVALID'));
    return;
  }

  next();
}
