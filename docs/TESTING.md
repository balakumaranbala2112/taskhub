# TaskHub Testing Guide

---

## 1. Automated Backend Integration Suite (`server/tests/api.test.ts`)

The backend integration suite exercises the real Express app via Node's built-in test runner (`node --test` via `tsx`) against `mongodb-memory-server` and `ioredis-mock`.

Run:

```bash
cd server
npm test
```

### Covered Scenarios

1. **Input & Password Validation**
   - Rejects weak registration passwords and malformed emails with `400` and normalized `{ success: false, message, error, code, errors: [{ field, message }] }`.
2. **Clean Account Registration & Empty Workspace**
   - `POST /api/auth/register` creates a non-demo user (`isDemo: false`) and private single-member workspace (`team.length === 1`).
   - Duplicate email registration returns `409`.
   - Projects, tasks, activities, and notifications are empty; Dashboard and Analytics metrics report real zeroed baseline values (`completedThisWeek: 0`, `sprintProgress: 0`, `completionRate: 0`, `averageCycleTime: '—'`).
3. **Authentication Lifecycle, Refresh Rotation & Reuse Detection**
   - Rejects bad credentials (`401`).
   - `POST /api/auth/refresh` rotates `taskhub_refresh`. Replaying a previously rotated token triggers reuse detection, revokes the entire `familyId`, and rejects subsequent refreshes with `401 SESSION_REVOKED`.
   - `POST /api/auth/password` rotates active sessions and authenticates with the updated password.
   - `POST /api/auth/logout` revokes active sessions so `/api/auth/me` returns `401`.
4. **Calendar Dates, Workspace Assignees, Real Metrics & IDOR Isolation**
   - Rejects impossible calendar dates (e.g. `2026-02-30`).
   - Rejects non-workspace project `memberIds` (`INVALID_MEMBER`) and non-workspace task `assigneeId` (`INVALID_ASSIGNEE`).
   - Verifies completing 1 of 1 task drives real Dashboard `sprintProgress: 100` and Analytics `completionRate: 100`.
   - Verifies User B receives `404` / `400` when attempting to read, mutate, or attach tasks to User A's project/task IDs.
   - Verifies deleting a project cascades and deletes its associated tasks.
5. **Demo Mode Isolation & Concurrent Seeding**
   - Concurrent `POST /api/auth/demo` requests succeed idempotently with exactly 3 projects and 10 tasks without race-condition duplicates.
   - Rejects password logins against the demo account (`401`).

---

## 2. Static Checks & Production Builds

```bash
cd server
npm run typecheck
npm run lint
npm run build

cd ../client
npm run typecheck
npm run lint
npm run build
```

---

## 3. Manual / Browser E2E Verification Checklist

1. **New User Onboarding**: Register a fresh user -> confirm empty Dashboard, My Tasks, Projects, Analytics (`0%`, empty chart), and Notifications -> reload page and confirm session persists via `GET /api/auth/me`.
2. **Workspace CRUD**: Create a project -> edit its status/due date -> create tasks -> search, filter, sort, move columns on Kanban board, edit details/subtasks/comments in Task Detail Drawer -> mark task completed and verify Dashboard/Analytics counts update accurately -> delete task and project.
3. **Settings & Security**: Update profile name/role, toggle Light/Dark theme, change password, sign out, and sign back in with new password.
4. **Demo Isolation**: Click "Try demo workspace" on Landing -> confirm pre-seeded demo workspace loads without affecting registered user accounts.
5. **Console & Layout Hygiene**: Verify zero uncaught console errors or failed image/network assets across desktop (`1440px`) and mobile (`390px`) viewports.
