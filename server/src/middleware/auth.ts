import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { loadEnv } from '../config/env.ts';
import { isSessionActive, storeSession } from '../services/cacheService.ts';
import { findUserById, type UserRecord } from '../services/userService.ts';
import { AppError } from '../utils/AppError.ts';

export const SESSION_COOKIE_NAME = 'taskhub_session';
export const CSRF_COOKIE_NAME = 'taskhub_csrf';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthTokenPayload {
  sub: string;
  jti: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: UserRecord;
  tokenJti?: string;
  authTransport?: 'cookie' | 'bearer';
}

export async function issueAuthSession(user: UserRecord): Promise<string> {
  const { jwtSecret } = loadEnv();
  const jti = crypto.randomBytes(16).toString('hex');
  await storeSession(jti, user.id, SESSION_TTL_SECONDS);

  const payload: AuthTokenPayload = {
    sub: user.id,
    jti,
    email: user.email,
  };

  return jwt.sign(payload, jwtSecret, { expiresIn: SESSION_TTL_SECONDS });
}

export function setAuthCookies(res: Response, token: string): void {
  const { cookieSecure } = loadEnv();
  const maxAge = SESSION_TTL_SECONDS * 1000;
  const csrfToken = crypto.randomBytes(24).toString('hex');

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge,
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
}

export function ensureCsrfCookie(req: Request, res: Response): void {
  if (req.cookies?.[CSRF_COOKIE_NAME]) return;
  const { cookieSecure } = loadEnv();
  const csrfToken = crypto.randomBytes(24).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  const { cookieSecure } = loadEnv();
  const baseOptions = {
    secure: cookieSecure,
    sameSite: 'lax' as const,
    path: '/',
  };

  res.clearCookie(SESSION_COOKIE_NAME, { ...baseOptions, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...baseOptions, httpOnly: false });
}

function extractToken(req: Request): { token: string; transport: 'cookie' | 'bearer' } | null {
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return { token: cookieToken.trim(), transport: 'cookie' };
  }

  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const bearer = header.slice('Bearer '.length).trim();
    if (bearer.length > 0) {
      return { token: bearer, transport: 'bearer' };
    }
  }

  return null;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const extracted = extractToken(req);
  if (!extracted) {
    next(AppError.unauthorized('Authentication required'));
    return;
  }

  try {
    const { jwtSecret } = loadEnv();
    const decoded = jwt.verify(extracted.token, jwtSecret) as AuthTokenPayload;
    const active = await isSessionActive(decoded.jti);
    if (!active) {
      next(AppError.unauthorized('Session expired or revoked', 'SESSION_REVOKED'));
      return;
    }

    const user = await findUserById(decoded.sub);
    if (!user) {
      next(AppError.unauthorized('User account not found', 'USER_NOT_FOUND'));
      return;
    }

    req.user = user;
    req.tokenJti = decoded.jti;
    req.authTransport = extracted.transport;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(AppError.unauthorized('Invalid or expired session token', 'INVALID_TOKEN'));
  }
}
