import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { closeDatabase, initDatabase } from '../src/config/db.ts';
import type { AppConfig } from '../src/config/env.ts';
import { closeRedis, initRedis } from '../src/config/redis.ts';
import { createApp } from '../src/index.ts';

class CookieJar {
  private cookies = new Map<string, string>();

  updateFromResponse(res: Response): void {
    const setCookies = res.headers.getSetCookie();
    for (const raw of setCookies) {
      const [pair] = raw.split(';');
      const eq = pair.indexOf('=');
      if (eq === -1) continue;
      const name = pair.slice(0, eq).trim();
      const value = pair.slice(eq + 1).trim();
      if (!value) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, value);
      }
    }
  }

  get(name: string): string | undefined {
    return this.cookies.get(name);
  }

  header(): string {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
}

async function apiCall(
  baseUrl: string,
  jar: CookieJar,
  path: string,
  options: RequestInit = {}
): Promise<{ status: number; body: Record<string, any> }> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  const cookieHeader = jar.header();
  if (cookieHeader) headers.Cookie = cookieHeader;

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrf = jar.get('taskhub_csrf');
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  jar.updateFromResponse(res);
  const body = (await res.json()) as Record<string, any>;
  return { status: res.status, body };
}

describe('TaskHub Backend API Integration Tests', () => {
  let baseUrl = '';
  let closeServer: () => Promise<void>;

  before(async () => {
    const config: AppConfig = {
      nodeEnv: 'test',
      isProduction: false,
      port: 0,
      clientUrl: 'http://localhost:5173',
      mongodbUri: 'memory',
      redisUrl: undefined,
      jwtSecret: 'test-jwt-secret-at-least-32-chars-long',
      cookieSecure: false,
    };

    await initDatabase(config.mongodbUri);
    await initRedis(config.redisUrl);
    const app = createApp(config);

    await new Promise<void>((resolve) => {
      const server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        closeServer = () =>
          new Promise<void>((res) => {
            server.close(() => res());
          });
        resolve();
      });
    });
  });

  after(async () => {
    await closeServer();
    await Promise.all([closeRedis(), closeDatabase()]);
  });

  it('rejects invalid registration inputs and weak passwords', async () => {
    const jar = new CookieJar();
    const weak = await apiCall(baseUrl, jar, '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'Alice', email: 'alice@example.com', password: 'short' }),
    });
    assert.equal(weak.status, 400);
    assert.equal(weak.body.success, false);
    assert.ok(Array.isArray(weak.body.errors));

    const badEmail = await apiCall(baseUrl, jar, '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'Alice', email: 'not-an-email', password: 'Password123' }),
    });
    assert.equal(badEmail.status, 400);
  });

  it('creates an empty workspace on registration with zero fake data and real zeroed metrics', async () => {
    const jar = new CookieJar();
    const reg = await apiCall(baseUrl, jar, '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alice Vance',
        email: 'alice@example.com',
        password: 'Password123',
      }),
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.email, 'alice@example.com');
    assert.equal(reg.body.user.isDemo, false);
    assert.equal(reg.body.team.length, 1);
    assert.equal(reg.body.team[0].id, reg.body.user.id);
    assert.ok(jar.get('taskhub_session'));
    assert.ok(jar.get('taskhub_refresh'));
    assert.ok(jar.get('taskhub_csrf'));

    // Duplicate email rejected
    const dup = await apiCall(baseUrl, new CookieJar(), '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alice Two',
        email: 'alice@example.com',
        password: 'Password123',
      }),
    });
    assert.equal(dup.status, 409);

    const [proj, tasks, dash, analytics, notifs] = await Promise.all([
      apiCall(baseUrl, jar, '/api/projects'),
      apiCall(baseUrl, jar, '/api/tasks'),
      apiCall(baseUrl, jar, '/api/dashboard'),
      apiCall(baseUrl, jar, '/api/analytics'),
      apiCall(baseUrl, jar, '/api/notifications'),
    ]);

    assert.equal(proj.body.projects.length, 0);
    assert.equal(tasks.body.tasks.length, 0);
    assert.equal(dash.body.kpis.completedThisWeek, 0);
    assert.equal(dash.body.kpis.sprintProgress, 0);
    assert.equal(dash.body.kpis.totalTaskCount, 0);
    assert.equal(dash.body.activities.length, 0);
    assert.equal(analytics.body.metrics.completionRate, 0);
    assert.equal(analytics.body.metrics.tasksShipped, 0);
    assert.equal(analytics.body.metrics.averageCycleTime, '—');
    assert.equal(analytics.body.metrics.memberCount, 1);
    assert.equal(notifs.body.items.length, 0);
  });

  it('supports login, refresh token rotation, reuse detection, password change, and logout', async () => {
    const jar = new CookieJar();

    const wrong = await apiCall(baseUrl, jar, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alice@example.com', password: 'WrongPassword1' }),
    });
    assert.equal(wrong.status, 401);

    const login = await apiCall(baseUrl, jar, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alice@example.com', password: 'Password123' }),
    });
    assert.equal(login.status, 200);
    const oldRefresh = jar.get('taskhub_refresh')!;
    assert.ok(oldRefresh);

    // Rotate refresh token
    const refreshed = await apiCall(baseUrl, jar, '/api/auth/refresh', { method: 'POST' });
    assert.equal(refreshed.status, 200);
    const newRefresh = jar.get('taskhub_refresh')!;
    assert.notEqual(newRefresh, oldRefresh);

    // Reusing old rotated refresh token must trigger reuse detection and revoke family
    const staleJar = new CookieJar();
    staleJar['cookies'].set('taskhub_refresh', oldRefresh);
    const reuseRes = await apiCall(baseUrl, staleJar, '/api/auth/refresh', { method: 'POST' });
    assert.equal(reuseRes.status, 401);
    assert.equal(reuseRes.body.code, 'SESSION_REVOKED');

    // Subsequent refresh on the compromised family must also fail
    const afterCompromise = await apiCall(baseUrl, jar, '/api/auth/refresh', { method: 'POST' });
    assert.equal(afterCompromise.status, 401);

    // Log in again and change password
    const freshJar = new CookieJar();
    const login2 = await apiCall(baseUrl, freshJar, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alice@example.com', password: 'Password123' }),
    });
    assert.equal(login2.status, 200);

    const pwRes = await apiCall(baseUrl, freshJar, '/api/auth/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword: 'Password123', newPassword: 'NewPassword456' }),
    });
    assert.equal(pwRes.status, 200);

    // Logout revokes session
    const out = await apiCall(baseUrl, freshJar, '/api/auth/logout', { method: 'POST' });
    assert.equal(out.status, 200);

    const meAfter = await apiCall(baseUrl, freshJar, '/api/auth/me');
    assert.equal(meAfter.status, 401);

    // Login with new password succeeds
    const login3 = await apiCall(baseUrl, new CookieJar(), '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alice@example.com', password: 'NewPassword456' }),
    });
    assert.equal(login3.status, 200);
  });

  it('validates dates, workspace assignees/members, real metrics, and cross-user isolation (IDOR)', async () => {
    const jarA = new CookieJar();
    const regA = await apiCall(baseUrl, jarA, '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'User A', email: 'usera@example.com', password: 'Password123' }),
    });
    assert.equal(regA.status, 201);
    const userAId = regA.body.user.id;

    // Invalid calendar date rejected
    const badDateProj = await apiCall(baseUrl, jarA, '/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'Bad Date Project', dueDate: '2026-02-30' }),
    });
    assert.equal(badDateProj.status, 400);

    // Non-workspace project member rejected
    const badMemberProj = await apiCall(baseUrl, jarA, '/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Invalid Member Project',
        dueDate: '2026-12-20',
        memberIds: ['demo-member-sofia'],
      }),
    });
    assert.equal(badMemberProj.status, 400);
    assert.equal(badMemberProj.body.code, 'INVALID_MEMBER');

    // Create valid project for User A
    const projA = await apiCall(baseUrl, jarA, '/api/projects', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alpha Project',
        description: 'Real project',
        dueDate: '2026-12-28',
      }),
    });
    assert.equal(projA.status, 201);
    const projectId = projA.body.project.id;

    // Non-workspace assignee rejected on task creation
    const badAssignee = await apiCall(baseUrl, jarA, '/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Task with bad assignee',
        projectId,
        dueDate: '2026-12-20',
        assigneeId: 'member-alex',
      }),
    });
    assert.equal(badAssignee.status, 400);
    assert.equal(badAssignee.body.code, 'INVALID_ASSIGNEE');

    // Create task with default owner assignee
    const taskA = await apiCall(baseUrl, jarA, '/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Real Task 1',
        projectId,
        dueDate: new Date().toISOString().slice(0, 10),
        priority: 'High',
      }),
    });
    assert.equal(taskA.status, 201);
    assert.equal(taskA.body.task.assigneeId, userAId);
    const taskId = taskA.body.task.id;

    // Complete task and verify real dashboard & analytics reflect 1/1 = 100%
    const patched = await apiCall(baseUrl, jarA, `/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Completed' }),
    });
    assert.equal(patched.status, 200);

    const dashA = await apiCall(baseUrl, jarA, '/api/dashboard');
    assert.equal(dashA.body.kpis.completedTotal, 1);
    assert.equal(dashA.body.kpis.completedThisWeek, 1);
    assert.equal(dashA.body.kpis.sprintProgress, 100);

    const analyticsA = await apiCall(baseUrl, jarA, '/api/analytics');
    assert.equal(analyticsA.body.metrics.completionRate, 100);
    assert.equal(analyticsA.body.metrics.tasksShipped, 1);

    // User B cannot access User A's project or task
    const jarB = new CookieJar();
    await apiCall(baseUrl, jarB, '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'User B', email: 'userb@example.com', password: 'Password123' }),
    });

    const bGetProj = await apiCall(baseUrl, jarB, `/api/projects/${projectId}`);
    assert.equal(bGetProj.status, 404);
    const bPatchTask = await apiCall(baseUrl, jarB, `/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ title: 'Hacked' }),
    });
    assert.equal(bPatchTask.status, 404);
    const bCreateUnderA = await apiCall(baseUrl, jarB, '/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'IDOR Task',
        projectId,
        dueDate: '2026-12-20',
      }),
    });
    assert.equal(bCreateUnderA.status, 400);

    // Deleting project cascades tasks
    const delProj = await apiCall(baseUrl, jarA, `/api/projects/${projectId}`, { method: 'DELETE' });
    assert.equal(delProj.status, 200);
    const tasksAfter = await apiCall(baseUrl, jarA, '/api/tasks');
    assert.equal(tasksAfter.body.tasks.length, 0);
  });

  it('isolates demo seeding and keeps concurrent demo logins idempotent', async () => {
    const jar1 = new CookieJar();
    const jar2 = new CookieJar();
    const [res1, res2] = await Promise.all([
      apiCall(baseUrl, jar1, '/api/auth/demo', { method: 'POST' }),
      apiCall(baseUrl, jar2, '/api/auth/demo', { method: 'POST' }),
    ]);

    assert.equal(res1.status, 200);
    assert.equal(res2.status, 200);
    assert.equal(res1.body.user.isDemo, true);

    const [proj, tasks] = await Promise.all([
      apiCall(baseUrl, jar1, '/api/projects'),
      apiCall(baseUrl, jar1, '/api/tasks'),
    ]);
    assert.equal(proj.body.projects.length, 3);
    assert.equal(tasks.body.tasks.length, 10);

    // Demo user cannot be logged into via password endpoint
    const demoPass = await apiCall(baseUrl, new CookieJar(), '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'alex@taskhub.io', password: 'anything123' }),
    });
    assert.equal(demoPass.status, 401);
  });
});
