import type { Request, Response } from 'express';
import {
  clearAuthCookies,
  ensureCsrfCookie,
  issueAuthSession,
  REFRESH_COOKIE_NAME,
  revokeAllUserSessions,
  setAuthCookies,
  type AuthenticatedRequest,
} from '../middleware/auth.ts';
import {
  changePassword,
  clearWorkspace,
  loginDemoUser,
  loginUser,
  logoutSession,
  refreshUserSession,
  registerUser,
  updateProfile,
} from '../services/authService.ts';
import { findUserById, sanitizeUser } from '../services/userService.ts';
import { ensureWorkspaceForUser } from '../services/workspaceService.ts';
import type {
  ChangePasswordInput,
  LoginInput,
  ProfileUpdateInput,
  RegisterInput,
} from '../validators/authValidators.ts';

export async function register(req: Request, res: Response): Promise<void> {
  const result = await registerUser(req.body as RegisterInput);
  setAuthCookies(res, result.tokens);
  res.status(201).json({
    user: result.user,
    team: result.team,
    workspace: result.workspace,
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await loginUser(req.body as LoginInput);
  setAuthCookies(res, result.tokens);
  res.json({
    user: result.user,
    team: result.team,
    workspace: result.workspace,
  });
}

export async function demo(_req: Request, res: Response): Promise<void> {
  const result = await loginDemoUser();
  setAuthCookies(res, result.tokens);
  res.json({
    user: result.user,
    team: result.team,
    workspace: result.workspace,
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const rawRefreshToken =
      typeof req.cookies?.[REFRESH_COOKIE_NAME] === 'string'
        ? req.cookies[REFRESH_COOKIE_NAME]
        : undefined;
    const result = await refreshUserSession(rawRefreshToken);
    setAuthCookies(res, result.tokens);
    res.json({
      user: result.user,
      team: result.team,
      workspace: result.workspace,
    });
  } catch (err) {
    clearAuthCookies(res);
    throw err;
  }
}

export async function logout(req: AuthenticatedRequest, res: Response): Promise<void> {
  const rawRefreshToken =
    typeof req.cookies?.[REFRESH_COOKIE_NAME] === 'string'
      ? req.cookies[REFRESH_COOKIE_NAME]
      : undefined;
  await logoutSession(req.tokenJti, rawRefreshToken);
  clearAuthCookies(res);
  res.json({ ok: true });
}

export async function me(req: AuthenticatedRequest, res: Response): Promise<void> {
  ensureCsrfCookie(req, res);
  const workspace = await ensureWorkspaceForUser(req.user!);
  res.json({
    user: sanitizeUser(req.user!),
    team: workspace.members,
    workspace: { id: workspace.id, name: workspace.name, isDemo: workspace.isDemo },
  });
}

export async function patchProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  const result = await updateProfile(req.user!.id, req.body as ProfileUpdateInput);
  res.json(result);
}

export async function postChangePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
  await changePassword(req.user!.id, req.body as ChangePasswordInput);
  // Re-issue a fresh session for the current client while keeping all other sessions revoked
  const user = await findUserById(req.user!.id);
  if (user) {
    await revokeAllUserSessions(user.id);
    const tokens = await issueAuthSession(user);
    setAuthCookies(res, tokens);
  }
  res.json({ ok: true });
}

export async function removeWorkspace(req: AuthenticatedRequest, res: Response): Promise<void> {
  await clearWorkspace(req.user!.id);
  res.json({ ok: true });
}
