import bcrypt from 'bcryptjs';
import { issueAuthSession } from '../middleware/auth.ts';
import { AppError } from '../utils/AppError.ts';
import { clearWorkspaceData } from './activityService.ts';
import { invalidateUserCache, revokeSession } from './cacheService.ts';
import { ensureDemoUser, seedWorkspaceForOwner } from './seedService.ts';
import {
  createUser,
  findUserByEmail,
  getTeamMembers,
  sanitizeUser,
  updateUserProfile,
  type PublicUser,
} from './userService.ts';
import type { TeamMember } from '../config/seedData.ts';
import type { LoginInput, ProfileUpdateInput, RegisterInput } from '../validators/authValidators.ts';

export interface AuthSessionResult {
  token: string;
  user: PublicUser;
  team: TeamMember[];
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
  });

  await seedWorkspaceForOwner(user.id);
  const token = await issueAuthSession(user);

  return {
    token,
    user: sanitizeUser(user),
    team: getTeamMembers(),
  };
}

export async function loginUser(input: LoginInput): Promise<AuthSessionResult> {
  const user = await findUserByEmail(input.email);
  if (!user) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  await seedWorkspaceForOwner(user.id);
  const token = await issueAuthSession(user);

  return {
    token,
    user: sanitizeUser(user),
    team: getTeamMembers(),
  };
}

export async function loginDemoUser(): Promise<AuthSessionResult> {
  const demoUser = await ensureDemoUser();
  const token = await issueAuthSession(demoUser);

  return {
    token,
    user: sanitizeUser(demoUser),
    team: getTeamMembers(),
  };
}

export async function logoutSession(jti?: string): Promise<void> {
  if (jti) {
    await revokeSession(jti);
  }
}

export async function updateProfile(
  userId: string,
  updates: ProfileUpdateInput
): Promise<PublicUser> {
  const updated = await updateUserProfile(userId, updates);
  await invalidateUserCache(userId);
  return sanitizeUser(updated);
}

export async function clearWorkspace(userId: string): Promise<void> {
  await clearWorkspaceData(userId);
  await invalidateUserCache(userId);
}
