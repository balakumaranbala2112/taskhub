import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  AVATARS,
  buildSeedActivities,
  buildSeedProjects,
  buildSeedTasks,
} from '../config/seedData.ts';
import { recordActivity } from './activityService.ts';
import { createProject, listProjects } from './projectService.ts';
import { createTask } from './taskService.ts';
import { createUser, findUserByEmail, type UserRecord } from './userService.ts';

export const DEMO_USER_EMAIL = 'alex@taskhub.io';

export async function seedWorkspaceForOwner(ownerId: string): Promise<void> {
  const existingProjects = await listProjects(ownerId);
  if (existingProjects.length > 0) return;

  const projectIdMap = new Map<string, string>();
  const seedProjects = buildSeedProjects();

  for (const sp of seedProjects) {
    const created = await createProject(ownerId, {
      name: sp.name,
      description: sp.description,
      status: sp.status,
      dueDate: sp.dueDate,
      memberIds: sp.memberIds,
    });
    projectIdMap.set(sp.id, created.id);
  }

  const fallbackProjectId = Array.from(projectIdMap.values())[0];
  const seedTasks = buildSeedTasks();
  for (const st of seedTasks) {
    const mappedProjectId = projectIdMap.get(st.projectId) ?? fallbackProjectId;
    await createTask(ownerId, {
      code: st.code,
      title: st.title,
      description: st.description,
      projectId: mappedProjectId,
      status: st.status,
      priority: st.priority,
      dueDate: st.dueDate,
      assigneeId: st.assigneeId,
      subtasks: st.subtasks,
      comments: st.comments,
      completedAt: st.completedAt,
    });
  }

  const seedActivities = buildSeedActivities();
  for (const sa of seedActivities) {
    await recordActivity(ownerId, {
      actorId: sa.actorId,
      actorName: sa.actorName,
      actorAvatar: sa.actorAvatar,
      message: sa.message,
      createdAt: sa.createdAt,
    });
  }
}

export async function ensureDemoUser(): Promise<UserRecord> {
  const existing = await findUserByEmail(DEMO_USER_EMAIL);
  if (existing) {
    await seedWorkspaceForOwner(existing.id);
    return existing;
  }

  // Non-guessable password hash ensures demo user is only entered via /api/auth/demo
  const unloginableHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
  const demoUser = await createUser({
    name: 'Alex Rivera',
    email: DEMO_USER_EMAIL,
    passwordHash: unloginableHash,
    role: 'Product Lead · TaskHub Workspace',
    avatar: AVATARS.alex,
    dailyDigest: true,
    theme: 'light',
  });

  await seedWorkspaceForOwner(demoUser.id);
  return demoUser;
}
