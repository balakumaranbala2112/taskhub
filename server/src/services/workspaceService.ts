import { WorkspaceModel, type IWorkspaceMember } from '../models/Workspace.ts';
import { AppError } from '../utils/AppError.ts';
import type { UserRecord } from './userService.ts';

export interface WorkspaceRecord {
  id: string;
  name: string;
  ownerId: string;
  members: IWorkspaceMember[];
  isDemo: boolean;
  seeded: boolean;
}

function toWorkspaceRecord(doc: {
  _id: unknown;
  name: string;
  ownerId: string;
  members?: IWorkspaceMember[];
  isDemo?: boolean;
  seeded?: boolean;
}): WorkspaceRecord {
  return {
    id: String(doc._id),
    name: doc.name,
    ownerId: doc.ownerId,
    members: doc.members ?? [],
    isDemo: Boolean(doc.isDemo),
    seeded: Boolean(doc.seeded),
  };
}

function defaultWorkspaceName(userName: string): string {
  const first = userName.trim().split(/\s+/)[0] || 'Personal';
  return `${first}'s Workspace`;
}

export async function ensureWorkspaceForUser(
  user: Pick<UserRecord, 'id' | 'name' | 'email' | 'role' | 'avatar' | 'isDemo'>,
  initialMembers?: IWorkspaceMember[]
): Promise<WorkspaceRecord> {
  const existing = await WorkspaceModel.findOne({ ownerId: user.id }).lean();
  if (existing) {
    return toWorkspaceRecord(existing);
  }

  const members: IWorkspaceMember[] = initialMembers ?? [
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
  ];

  const created = await WorkspaceModel.findOneAndUpdate(
    { ownerId: user.id },
    {
      $setOnInsert: {
        name: user.isDemo ? 'TaskHub Demo Workspace' : defaultWorkspaceName(user.name),
        ownerId: user.id,
        members,
        isDemo: user.isDemo,
        seeded: false,
      },
    },
    { upsert: true, returnDocument: 'after' }
  ).lean();

  return toWorkspaceRecord(created!);
}

export async function getWorkspaceByOwner(ownerId: string): Promise<WorkspaceRecord | null> {
  const doc = await WorkspaceModel.findOne({ ownerId }).lean();
  return doc ? toWorkspaceRecord(doc) : null;
}

export async function syncOwnerMemberProfile(user: UserRecord): Promise<void> {
  await WorkspaceModel.updateOne(
    { ownerId: user.id, 'members.id': user.id },
    {
      $set: {
        'members.$.name': user.name,
        'members.$.email': user.email,
        'members.$.role': user.role,
        'members.$.avatar': user.avatar,
      },
    }
  );
}

export async function assertWorkspaceAssignee(
  ownerId: string,
  assigneeId: string
): Promise<WorkspaceRecord> {
  const workspace = await getWorkspaceByOwner(ownerId);
  if (!workspace) {
    throw AppError.badRequest('Workspace not found for account.');
  }
  const isMember = workspace.members.some((m) => m.id === assigneeId);
  if (!isMember) {
    throw AppError.badRequest(
      'Selected assignee is not a member of this workspace.',
      undefined,
      'INVALID_ASSIGNEE',
      [{ field: 'assigneeId', message: 'Assignee must belong to this workspace' }]
    );
  }
  return workspace;
}

export async function assertWorkspaceMembers(
  ownerId: string,
  memberIds: string[]
): Promise<WorkspaceRecord> {
  const workspace = await getWorkspaceByOwner(ownerId);
  if (!workspace) {
    throw AppError.badRequest('Workspace not found for account.');
  }
  const validIds = new Set(workspace.members.map((m) => m.id));
  const invalid = memberIds.filter((id) => !validIds.has(id));
  if (invalid.length > 0) {
    throw AppError.badRequest(
      'One or more selected members do not belong to this workspace.',
      undefined,
      'INVALID_MEMBER',
      [{ field: 'memberIds', message: 'All project members must belong to this workspace' }]
    );
  }
  return workspace;
}
