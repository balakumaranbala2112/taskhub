import mongoose from 'mongoose';
import { UserModel, type IUserDocument } from '../models/User.ts';
import { AppError } from '../utils/AppError.ts';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  avatar: string;
  theme: 'light' | 'dark';
  isDemo: boolean;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  theme: 'light' | 'dark';
  isDemo: boolean;
}

function toUserRecord(doc: {
  _id: unknown;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  avatar: string;
  theme: 'light' | 'dark';
  isDemo?: boolean;
  createdAt?: Date;
}): UserRecord {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role,
    avatar: doc.avatar,
    theme: doc.theme,
    isDemo: Boolean(doc.isDemo),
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
    theme: user.theme,
    isDemo: user.isDemo,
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
  theme?: 'light' | 'dark';
  isDemo?: boolean;
}): Promise<UserRecord> {
  const normalized = input.email.trim().toLowerCase();
  const doc: IUserDocument = await UserModel.create({
    name: input.name.trim(),
    email: normalized,
    passwordHash: input.passwordHash,
    role: input.role?.trim() || 'Workspace Owner',
    avatar: input.avatar ?? '',
    theme: input.theme ?? 'light',
    isDemo: input.isDemo ?? false,
  });
  return toUserRecord(doc);
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Pick<UserRecord, 'name' | 'email' | 'role' | 'theme'>>
): Promise<UserRecord> {
  if (!mongoose.isValidObjectId(userId)) {
    throw AppError.notFound('User not found');
  }

  const payload: Partial<Pick<IUserDocument, 'name' | 'email' | 'role' | 'theme'>> = {};
  if (updates.name !== undefined) payload.name = updates.name.trim();
  if (updates.role !== undefined) payload.role = updates.role.trim();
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
  if (updates.theme !== undefined) payload.theme = updates.theme;

  const doc = await UserModel.findByIdAndUpdate(userId, { $set: payload }, { returnDocument: 'after' }).lean();
  if (!doc) {
    throw AppError.notFound('User not found');
  }
  return toUserRecord(doc);
}

export async function updateUserPasswordHash(userId: string, passwordHash: string): Promise<void> {
  if (!mongoose.isValidObjectId(userId)) {
    throw AppError.notFound('User not found');
  }
  const res = await UserModel.updateOne({ _id: userId }, { $set: { passwordHash } });
  if (!res.matchedCount) {
    throw AppError.notFound('User not found');
  }
}
