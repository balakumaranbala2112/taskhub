import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  buildDemoMembers,
  buildSeedActivities,
  buildSeedProjects,
  buildSeedTasks,
} from '../config/seedData.ts';
import { ActivityModel } from '../models/Activity.ts';
import { ProjectModel } from '../models/Project.ts';
import { TaskModel } from '../models/Task.ts';
import { WorkspaceModel } from '../models/Workspace.ts';
import { createUser, findUserByEmail, type UserRecord } from './userService.ts';
import { ensureWorkspaceForUser } from './workspaceService.ts';

export const DEMO_USER_EMAIL = 'alex@taskhub.io';

let demoProvisionPromise: Promise<UserRecord> | null = null;

async function seedDemoWorkspaceIdempotently(demoUser: UserRecord): Promise<void> {
  const workspace = await ensureWorkspaceForUser(demoUser, buildDemoMembers(demoUser.id));

  // Recover partial seeding cleanly if marked seeded with 0 projects, otherwise respect existing state
  const existingProjects = await ProjectModel.find({ ownerId: demoUser.id }).lean();
  if (workspace.seeded && existingProjects.length > 0) {
    return;
  }

  // Clean up any partial remnants before seeding atomically
  if (!workspace.seeded || existingProjects.length === 0) {
    await Promise.all([
      TaskModel.deleteMany({ ownerId: demoUser.id }),
      ProjectModel.deleteMany({ ownerId: demoUser.id }),
      ActivityModel.deleteMany({ ownerId: demoUser.id }),
    ]);
  }

  const projectKeyToId = new Map<string, string>();
  const seedProjects = buildSeedProjects(demoUser.id);

  for (const sp of seedProjects) {
    const created = await ProjectModel.create({
      name: sp.name,
      description: sp.description,
      status: sp.status,
      dueDate: sp.dueDate,
      memberIds: sp.memberIds,
      ownerId: demoUser.id,
      workspaceId: workspace.id,
    });
    projectKeyToId.set(sp.key, String(created._id));
  }

  const fallbackProjectId = Array.from(projectKeyToId.values())[0];
  const seedTasks = buildSeedTasks(demoUser.id);

  for (const st of seedTasks) {
    const mappedProjectId = projectKeyToId.get(st.projectKey) ?? fallbackProjectId;
    const createdAt = new Date(Date.now() + st.createdAtOffsetHours * 60 * 60 * 1000);
    await TaskModel.create({
      code: st.code,
      title: st.title,
      description: st.description,
      projectId: mappedProjectId,
      status: st.status,
      priority: st.priority,
      dueDate: st.dueDate,
      assigneeId: st.assigneeId,
      ownerId: demoUser.id,
      workspaceId: workspace.id,
      subtasks: st.subtasks,
      comments: st.comments,
      completedAt: st.completedAt,
      createdAt,
      updatedAt: createdAt,
    });
  }

  const seedActivities = buildSeedActivities(demoUser.id);
  for (const sa of seedActivities) {
    await ActivityModel.create({
      ownerId: demoUser.id,
      workspaceId: workspace.id,
      actorId: sa.actorId,
      actorName: sa.actorName,
      actorAvatar: sa.actorAvatar,
      message: sa.message,
      createdAt: new Date(sa.createdAt),
    });
  }

  await WorkspaceModel.updateOne(
    { _id: workspace.id },
    { $set: { seeded: true, isDemo: true, members: buildDemoMembers(demoUser.id) } }
  );
}

export async function ensureDemoUser(): Promise<UserRecord> {
  if (demoProvisionPromise) {
    return demoProvisionPromise;
  }

  demoProvisionPromise = (async () => {
    try {
      let demoUser = await findUserByEmail(DEMO_USER_EMAIL);
      if (!demoUser) {
        // Non-guessable hash prevents password login for the demo account
        const unloginableHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
        demoUser = await createUser({
          name: 'Alex Rivera',
          email: DEMO_USER_EMAIL,
          passwordHash: unloginableHash,
          role: 'Product Lead',
          avatar: '',
          theme: 'light',
          isDemo: true,
        });
      }

      await seedDemoWorkspaceIdempotently(demoUser);
      return demoUser;
    } finally {
      demoProvisionPromise = null;
    }
  })();

  return demoProvisionPromise;
}
