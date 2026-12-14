import bcrypt from 'bcryptjs';
import {
  issueAuthSession,
  revokeAllUserSessions,
  revokeAuthSession,
  rotateRefreshSession,
  type IssuedSessionTokens,
} from '../middleware/auth.ts';
import type { IWorkspaceMember } from '../models/Workspace.ts';
import { AppError } from '../utils/AppError.ts';
import { clearWorkspaceData } from './activityService.ts';
import { invalidateUserCache } from './cacheService.ts';
import { ensureDemoUser } from './seedService.ts';
import {
  createUser,
  findUserByEmail,
  findUserById,
  sanitizeUser,
  updateUserPasswordHash,
  updateUserProfile,
  type PublicUser,
} from './userService.ts';
import {
  ensureWorkspaceForUser,
  syncOwnerMemberProfile,
  type WorkspaceRecord,
} from './workspaceService.ts';
import type {
  ChangePasswordInput,
  LoginInput,
  ProfileUpdateInput,
  RegisterInput,
} from '../validators/authValidators.ts';

export interface AuthSessionResult {
  tokens: IssuedSessionTokens;
  user: PublicUser;
  team: IWorkspaceMember[];
  workspace: Pick<WorkspaceRecord, 'id' | 'name' | 'isDemo'>;
}

export async function registerUser(input: RegisterInput): Promise<AuthSessionResult> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw AppError.conflict('An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await createUser({
    name: input.name,
    email: input.email,
    passwordHash,
    isDemo: false,
  });

  // Normal registration creates an empty workspace containing only the owner
  const workspace = await ensureWorkspaceForUser(user);
  const tokens = await issueAuthSession(user);

  return {
    tokens,
    user: sanitizeUser(user),
    team: workspace.members,
    workspace: { id: workspace.id, name: workspace.name, isDemo: workspace.isDemo },
  };
}

export async function loginUser(input: LoginInput): Promise<AuthSessionResult> {
  const user = await findUserByEmail(input.email);
  if (!user || user.isDemo) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  const workspace = await ensureWorkspaceForUser(user);
  const tokens = await issueAuthSession(user);

  return {
    tokens,
    user: sanitizeUser(user),
    team: workspace.members,
    workspace: { id: workspace.id, name: workspace.name, isDemo: workspace.isDemo },
  };
}

export async function loginDemoUser(): Promise<AuthSessionResult> {
  const demoUser = await ensureDemoUser();
  const workspace = await ensureWorkspaceForUser(demoUser);
  const tokens = await issueAuthSession(demoUser);

  return {
    tokens,
    user: sanitizeUser(demoUser),
    team: workspace.members,
    workspace: { id: workspace.id, name: workspace.name, isDemo: workspace.isDemo },
  };
}

export async function refreshUserSession(rawRefreshToken?: string): Promise<AuthSessionResult> {
  if (!rawRefreshToken) {
    throw AppError.unauthorized('Missing refresh token', 'MISSING_REFRESH_TOKEN');
  }
  const { user, tokens } = await rotateRefreshSession(rawRefreshToken);
  const workspace = await ensureWorkspaceForUser(user);

  return {
    tokens,
    user: sanitizeUser(user),
    team: workspace.members,
    workspace: { id: workspace.id, name: workspace.name, isDemo: workspace.isDemo },
  };
}

export async function logoutSession(jti?: string, rawRefreshToken?: string): Promise<void> {
  await revokeAuthSession({ jti, rawRefreshToken });
}

export async function updateProfile(
  userId: string,
  updates: ProfileUpdateInput
): Promise<{ user: PublicUser; team: IWorkspaceMember[] }> {
  const updated = await updateUserProfile(userId, updates);
  await syncOwnerMemberProfile(updated);
  const workspace = await ensureWorkspaceForUser(updated);
  await invalidateUserCache(userId);
  return { user: sanitizeUser(updated), team: workspace.members };
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput
): Promise<void> {
  const user = await findUserById(userId);
  if (!user) {
    throw AppError.notFound('User not found');
  }
  if (user.isDemo) {
    throw AppError.forbidden('Demo account password cannot be changed.', 'DEMO_READONLY');
  }

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw AppError.badRequest(
      'Current password is incorrect.',
      undefined,
      'INVALID_PASSWORD',
      [{ field: 'currentPassword', message: 'Current password is incorrect' }]
    );
  }

  const nextHash = await bcrypt.hash(input.newPassword, 10);
  await updateUserPasswordHash(userId, nextHash);
  await revokeAllUserSessions(userId);
}

export async function clearWorkspace(userId: string): Promise<void> {
  await clearWorkspaceData(userId);
  await invalidateUserCache(userId);
}
