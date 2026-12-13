import type { Request, Response } from 'express';
import {
  clearAuthCookies,
  ensureCsrfCookie,
  setAuthCookies,
  type AuthenticatedRequest,
} from '../middleware/auth.ts';
import {
  clearWorkspace,
  loginDemoUser,
  loginUser,
  logoutSession,
  registerUser,
  updateProfile,
} from '../services/authService.ts';
import { getTeamMembers, sanitizeUser } from '../services/userService.ts';
import type { LoginInput, ProfileUpdateInput, RegisterInput } from '../validators/authValidators.ts';

export async function register(req: Request, res: Response): Promise<void> {
  const result = await registerUser(req.body as RegisterInput);
  setAuthCookies(res, result.token);
  res.status(201).json({
    user: result.user,
    team: result.team,
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await loginUser(req.body as LoginInput);
  setAuthCookies(res, result.token);
  res.json({
    user: result.user,
    team: result.team,
  });
}

export async function demo(_req: Request, res: Response): Promise<void> {
  const result = await loginDemoUser();
  setAuthCookies(res, result.token);
  res.json({
    user: result.user,
    team: result.team,
  });
}

export async function logout(req: AuthenticatedRequest, res: Response): Promise<void> {
  await logoutSession(req.tokenJti);
  clearAuthCookies(res);
  res.json({ ok: true });
}

export async function me(req: AuthenticatedRequest, res: Response): Promise<void> {
  ensureCsrfCookie(req, res);
  res.json({
    user: sanitizeUser(req.user!),
    team: getTeamMembers(),
  });
}

export async function patchProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = await updateProfile(req.user!.id, req.body as ProfileUpdateInput);
  res.json({ user });
}

export async function removeWorkspace(req: AuthenticatedRequest, res: Response): Promise<void> {
  await clearWorkspace(req.user!.id);
  res.json({ ok: true });
}
