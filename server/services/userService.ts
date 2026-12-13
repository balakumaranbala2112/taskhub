import mongoose from 'mongoose';
import { AVATARS, TEAM_MEMBERS, type TeamMember } from '../config/seedData.ts';
import { UserModel, type IUserDocument } from '../models/User.ts';
import { AppError } from '../utils/AppError.ts';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  avatar: string;
  dailyDigest: boolean;
  theme: 'light' | 'dark';
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  dailyDigest: boolean;
  theme: 'light' | 'dark';
}

function toUserRecord(doc: {
  _id: unknown;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  avatar: string;
  dailyDigest: boolean;
  theme: 'light' | 'dark';
  createdAt?: Date;
}): UserRecord {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role,
    avatar: doc.avatar,
    dailyDigest: doc.dailyDigest,
    theme: doc.theme,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

export function sanitizeUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    dailyDigest: user.dailyDigest,
    theme: user.theme,
  };
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  const doc = await UserModel.findOne({ email: normalized }).lean();
  return doc ? toUserRecord(doc) : null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  const doc = await UserModel.findById(id).lean();
  return doc ? toUserRecord(doc) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role?: string;
  avatar?: string;
  dailyDigest?: boolean;
  theme?: 'light' | 'dark';
}): Promise<UserRecord> {
  const normalized = input.email.trim().toLowerCase();
  const doc: IUserDocument = await UserModel.create({
    name: input.name.trim(),
    email: normalized,
    passwordHash: input.passwordHash,
    role: input.role ?? 'Product Lead · TaskHub Workspace',
    avatar: input.avatar ?? AVATARS.alex,
    dailyDigest: input.dailyDigest ?? true,
    theme: input.theme ?? 'light',
  });
  return toUserRecord(doc);
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Pick<UserRecord, 'name' | 'email' | 'dailyDigest' | 'theme'>>
): Promise<UserRecord> {
  if (!mongoose.isValidObjectId(userId)) {
    throw AppError.notFound('User not found');
  }

  const payload: Partial<Pick<IUserDocument, 'name' | 'email' | 'dailyDigest' | 'theme'>> = {};
  if (updates.name !== undefined) payload.name = updates.name.trim();
  if (updates.email !== undefined) {
    const normalizedEmail = updates.email.trim().toLowerCase();
    const existing = await UserModel.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    }).lean();
    if (existing) {
      throw AppError.conflict('An account with this email already exists.');
    }
    payload.email = normalizedEmail;
  }
  if (updates.dailyDigest !== undefined) payload.dailyDigest = updates.dailyDigest;
  if (updates.theme !== undefined) payload.theme = updates.theme;

  const doc = await UserModel.findByIdAndUpdate(userId, { $set: payload }, { new: true }).lean();
  if (!doc) {
    throw AppError.notFound('User not found');
  }
  return toUserRecord(doc);
}

export function getTeamMembers(): TeamMember[] {
  return TEAM_MEMBERS;
}
