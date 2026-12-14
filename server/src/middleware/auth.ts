import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { loadEnv } from '../config/env.ts';
import { RefreshTokenModel } from '../models/RefreshToken.ts';
import { isSessionActive, revokeSession, storeSession } from '../services/cacheService.ts';
import { findUserById, type UserRecord } from '../services/userService.ts';
import { AppError } from '../utils/AppError.ts';

export const SESSION_COOKIE_NAME = 'taskhub_session';
export const REFRESH_COOKIE_NAME = 'taskhub_refresh';
export const CSRF_COOKIE_NAME = 'taskhub_csrf';
export const ACCESS_TOKEN_TTL_SECONDS = 60 * 15; // 15 minutes
export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthTokenPayload {
  sub: string;
  jti: string;
  email: string;
}

export interface IssuedSessionTokens {
  accessToken: string;
  refreshToken: string;
  jti: string;
  familyId: string;
}

export interface AuthenticatedRequest extends Request {
  user?: UserRecord;
  tokenJti?: string;
  authTransport?: 'cookie' | 'bearer';
}

export function hashRefreshToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function issueAuthSession(
  user: UserRecord,
  existingFamilyId?: string
): Promise<IssuedSessionTokens> {
  const { jwtSecret } = loadEnv();
  const jti = crypto.randomBytes(16).toString('hex');
  const familyId = existingFamilyId ?? crypto.randomBytes(16).toString('hex');
  const refreshToken = crypto.randomBytes(48).toString('hex');
  const tokenHash = hashRefreshToken(refreshToken);

  await storeSession(jti, user.id, ACCESS_TOKEN_TTL_SECONDS);

  await RefreshTokenModel.create({
    userId: user.id,
    familyId,
    jti,
    tokenHash,
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    revokedAt: null,
    replacedByHash: null,
  });

  const payload: AuthTokenPayload = {
    sub: user.id,
    jti,
    email: user.email,
  };

  const accessToken = jwt.sign(payload, jwtSecret, { expiresIn: ACCESS_TOKEN_TTL_SECONDS });

  return {
    accessToken,
    refreshToken,
    jti,
    familyId,
  };
}

export async function rotateRefreshSession(rawRefreshToken: string): Promise<{
  user: UserRecord;
  tokens: IssuedSessionTokens;
}> {
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const existing = await RefreshTokenModel.findOne({ tokenHash });

  if (!existing) {
    throw AppError.unauthorized('Invalid refresh token', 'INVALID_REFRESH_TOKEN');
  }

  if (existing.revokedAt !== null) {
    // Reuse of a rotated/revoked token compromises the whole family -> revoke family
    const familyTokens = await RefreshTokenModel.find({
      familyId: existing.familyId,
      revokedAt: null,
    }).lean();
    await Promise.all([
      RefreshTokenModel.updateMany(
        { familyId: existing.familyId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      ),
      ...familyTokens.map((t) => revokeSession(t.jti)),
      revokeSession(existing.jti),
    ]);
    throw AppError.unauthorized('Session invalidated; please sign in again.', 'SESSION_REVOKED');
  }

  if (existing.expiresAt.getTime() <= Date.now()) {
    existing.revokedAt = new Date();
    await existing.save();
    await revokeSession(existing.jti);
    throw AppError.unauthorized('Session expired; please sign in again.', 'REFRESH_EXPIRED');
  }

  const user = await findUserById(existing.userId);
  if (!user) {
    existing.revokedAt = new Date();
    await existing.save();
    throw AppError.unauthorized('User account not found', 'USER_NOT_FOUND');
  }

  const nextTokens = await issueAuthSession(user, existing.familyId);
  existing.revokedAt = new Date();
  existing.replacedByHash = hashRefreshToken(nextTokens.refreshToken);
  await existing.save();
  await revokeSession(existing.jti);

  return { user, tokens: nextTokens };
}

export async function revokeAuthSession(options: {
  jti?: string;
  rawRefreshToken?: string;
}): Promise<void> {
  if (options.jti) {
    await revokeSession(options.jti);
  }

  let familyId: string | undefined;
  if (options.rawRefreshToken) {
    const doc = await RefreshTokenModel.findOne({
      tokenHash: hashRefreshToken(options.rawRefreshToken),
    }).lean();
    familyId = doc?.familyId;
  } else if (options.jti) {
    const doc = await RefreshTokenModel.findOne({ jti: options.jti }).lean();
    familyId = doc?.familyId;
  }

  if (familyId) {
    const active = await RefreshTokenModel.find({ familyId, revokedAt: null }).lean();
    await Promise.all([
      RefreshTokenModel.updateMany({ familyId, revokedAt: null }, { $set: { revokedAt: new Date() } }),
      ...active.map((t) => revokeSession(t.jti)),
    ]);
  }
}

export async function revokeAllUserSessions(
  userId: string,
  exceptFamilyId?: string
): Promise<void> {
  const filter: Record<string, unknown> = { userId, revokedAt: null };
  if (exceptFamilyId) {
    filter.familyId = { $ne: exceptFamilyId };
  }
  const active = await RefreshTokenModel.find(filter).lean();
  if (active.length === 0) return;

  await Promise.all([
    RefreshTokenModel.updateMany(filter, { $set: { revokedAt: new Date() } }),
    ...active.map((t) => revokeSession(t.jti)),
  ]);
}

export function setAuthCookies(res: Response, tokens: IssuedSessionTokens): void {
  const { cookieSecure } = loadEnv();
  const csrfToken = crypto.randomBytes(24).toString('hex');

  res.cookie(SESSION_COOKIE_NAME, tokens.accessToken, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_TOKEN_TTL_SECONDS * 1000,
  });

  res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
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
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  const { cookieSecure } = loadEnv();
  const baseOptions = {
    secure: cookieSecure,
    sameSite: 'lax' as const,
  };

  res.clearCookie(SESSION_COOKIE_NAME, { ...baseOptions, path: '/', httpOnly: true });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...baseOptions, path: '/api/auth', httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...baseOptions, path: '/', httpOnly: false });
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
