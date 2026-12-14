# TaskHub — Engineering & Product Audit

## 1. Current Architecture

TaskHub is organized as an independent two-package monorepo:
- **`client/`**: React 19, TypeScript, Vite 8 (port `5173`), Tailwind CSS v4, Lucide React. Communicates with `/api/*` via Vite dev proxy (`credentials: 'include'`, `X-CSRF-Token` header).
- **`server/`**: Node.js, Express 4 (port `3000`), TypeScript (`tsx` dev / `esbuild` bundle prod), Mongoose 9 (MongoDB), `ioredis` / `ioredis-mock` (Redis), Zod, JWT, `bcryptjs`, Helmet, CORS.
- **Infrastructure**: `docker-compose.yml` defines `mongodb` (`mongo:7`) and `redis` (`redis:7-alpine`) with named persistent volumes.

---

## 2. Existing Technology Stack

- **Frontend**: `react@^19.0.1`, `react-dom@^19.0.1`, `lucide-react@^0.546.0`, `vite@^8.3.0`, `@tailwindcss/vite@^4.3.3`, `typescript@^7.0.2`.
- **Backend**: `express@^4.21.2`, `mongoose@^9.13.4`, `ioredis@^6.1.1`, `ioredis-mock@^9.0.0`, `jsonwebtoken@^9.0.3`, `bcryptjs@^3.0.3`, `cookie-parser@^1.4.7`, `cors@^2.8.6`, `helmet@^9.0.0`, `zod@^4.6.7`, `dotenv@^17.2.3`.

---

## 3. Major Problems Identified

### 3.1 Authentication & Session Management (`server/src/middleware/auth.ts`, `server/src/services/authService.ts`)
- **Single long-lived token without refresh rotation**: `issueAuthSession()` issues a 7-day JWT directly in `taskhub_session` with no short-lived access token, no refresh token model, no refresh rotation, and no token-family reuse detection.
- **No password change or session revocation across devices**: Users cannot change their password in Settings or revoke active sessions.
- **Deceptive auth UI (`client/src/features/auth/AuthPage.tsx`)**: Google and GitHub buttons trigger `loginDemo()` (logging into `alex@taskhub.io`) rather than OAuth, and "Forgot password?" tells users to click Google/GitHub for the demo workspace.

### 3.2 Registration & Demo Data Contamination (`server/src/services/authService.ts`, `server/src/services/seedService.ts`, `server/src/services/userService.ts`)
- **Normal registration seeds fake data**: `registerUser()` calls `seedWorkspaceForOwner(user.id)`, populating every newly registered user with 3 sample projects, 10 sample tasks, 5 sample activity items, and sample comments.
- **Normal login re-seeds empty workspaces**: `loginUser()` also calls `seedWorkspaceForOwner(user.id)`, so clearing a workspace and logging back in restores fake sample data.
- **Hardcoded fake team roster**: `getTeamMembers()` returns static `TEAM_MEMBERS` (`Alex Rivera`, `Sofia Chen`, `Maya Lin`, `Liam Vance`) to every user regardless of account or workspace.
- **Concurrent demo seeding race**: `seedWorkspaceForOwner()` checks `listProjects(ownerId)` then loops creating documents without concurrency locking, risking duplicate seed data under simultaneous `/api/auth/demo` calls.

### 3.3 Fabricated Dashboard, Analytics & Dates (`server/src/services/dashboardService.ts`, `analyticsService.ts`, `client/`)
- `dashboardService.ts` fabricates `completedThisWeek: completedTasks.length + 20`, hardcodes `completedDelta: '+14% vs last wk'`, hardcodes `dueTomorrow` against `'2026-12-14'`, and floors `sprintProgress` at `78%`.
- `analyticsService.ts` fabricates `completionRate` (`+ 49` and `82%` floor), `tasksShipped: 34 + completedCount`, hardcoded `dailyVelocity` numbers, hardcoded `rangeLabel: 'Dec 7 – Dec 13'`, and hardcoded `averageCycleTime: '1.4d'`.
- Frontend files (`DashboardPage.tsx`, `AnalyticsPage.tsx`, `CalendarPage.tsx`, `format.ts`) duplicate hardcoded `'2026-12-13'` dates and fallback fabricated KPI values.

### 3.4 Database Integrity & Validation (`server/src/models/`, `validators/`, `services/`)
- **Missing `Workspace` & `RefreshToken` models**: Workspace membership is implicit (`ownerId` string) rather than modeled cleanly, and refresh tokens are not persisted.
- **Insufficient date validation**: `taskValidators.ts` and `projectValidators.ts` only check `/^\d{4}-\d{2}-\d{2}$/`, allowing invalid calendar dates such as `2026-02-31`.
- **Missing assignee/member business validation**: `createTask` / `updateTask` / `createProject` / `updateProject` accept arbitrary `assigneeId` and `memberIds` strings without verifying workspace membership. `createTask` defaults `assigneeId` to `'member-alex'` even for real registered accounts.
- **Broken external avatars**: `AVATARS` in `seedData.ts` and `LandingPage.tsx` point to external `lh3.googleusercontent.com` URLs that fail to load in browser requests.
- **Inconsistent error response format**: Currently returns `{ error, code, details }` without `success` or normalized field-level `{ field, message }` array.

### 3.5 Frontend Architecture & UI/UX Problems (`client/src/`)
- **Incomplete project CRUD**: Backend supports `PATCH /api/projects/:id` and `DELETE /api/projects/:id`, but `ProjectsPage.tsx` provides no UI to edit or delete projects.
- **Missing task list controls**: `MyTasksPage.tsx` has no search bar, status/priority filter, or sorting controls.
- **No error feedback on workspace sync/mutations**: `App.tsx` catches `refreshWorkspace()` and toggle/move errors with `console.error` only, showing no user-visible error state or retry action; there is no React ErrorBoundary.
- **Non-functional settings & footer placeholders**: `dailyDigest` checkbox updates a flag with no email system behind it; Landing footer links (`Privacy`, `Terms`, `Changelog`) point to `#features`, `#workflow`, `#pricing`.
- **Generic card-heavy aesthetic & visual clutter**: Excessive card wrappers, gradient primary buttons, redundant priority badge + select control in `TaskDetailDrawer.tsx`, overlapping monogram badges in `DashboardPage.tsx` / `ProjectsPage.tsx`, and lack of tailored empty states for new users.

### 3.6 Testing Gaps
- Neither `client/package.json` nor `server/package.json` has automated test suites (`unit`, `integration`, or `e2e`) covering auth lifecycle, empty-workspace registration, demo isolation, cross-user IDOR isolation, validation, or real metric calculations.

---

## 4. Recommended Implementation Order

1. **Backend Models & Auth Hardening**: Add `Workspace` and `RefreshToken` models; implement access + rotating refresh token cookies with reuse detection, `/api/auth/refresh`, password change, and user-isolated workspace scoping.
2. **Demo Isolation & Clean Registration**: Remove `seedWorkspaceForOwner()` from `registerUser()` and `loginUser()`; provision empty workspaces for real users; isolate concurrency-safe idempotent demo seeding strictly to `/api/auth/demo`.
3. **Validation, Business Rules & Real Metrics**: Add calendar date validation, workspace member verification for `assigneeId`/`memberIds`, MongoDB-level task filtering/sorting/pagination, project edit/delete, and 100% real database-driven Dashboard & Analytics calculations (plus real dates across `format.ts` and `CalendarPage.tsx`).
4. **Frontend Engineering & Design System**: Create cohesive design tokens and reusable UI primitives (`Button`, `Input`, `Badge`, `Dialog`, `EmptyState`, `Toast`, `ErrorBoundary`); refactor state/API client with automatic token refresh and inline/toast error handling.
5. **UI/UX Redesign**: Redesign Landing, Auth, Workspace Shell, Dashboard, Tasks (toolbar, inline controls, Kanban, drawer), Projects (edit/delete/detail), Calendar, Analytics, Command Palette, and Settings following Linear/Vercel/Stripe clarity and responsiveness.
6. **Automated & Browser QA**: Add backend integration tests (`node --test` / `tsx`) for auth, empty registration, demo isolation, IDOR isolation, validation, and metrics; run typechecks, builds, and headless Chrome E2E workflow verification across real new accounts and demo mode.
