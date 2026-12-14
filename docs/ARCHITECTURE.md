# TaskHub Architecture & Security

This document describes the implemented architecture, request lifecycle, authentication model, database schema relationships, Redis usage, and security controls across `client/` and `server/`.

---

## 1. Monorepo Architecture

TaskHub separates frontend and backend into two independent npm packages:

- **`client/`**: React 19 + TypeScript + Vite 8 SPA running on port `5173` in development. Proxies `/api/*` to `http://localhost:3000`. Builds static output to `client/dist/`.
- **`server/`**: Node.js + Express 4 + Mongoose 9 + `ioredis` API running on port `3000`. Uses `tsx` in development and bundles to `server/dist/index.js` via `esbuild` for production.
- **`docker-compose.yml`**: Runs `mongodb` (`mongo:7`, port `27017`) and `redis` (`redis:7-alpine`, port `6379`) with persistent named volumes (`taskhub_mongo_data`, `taskhub_redis_data`) and health checks.

---

## 2. Frontend Architecture & API Client

- **State & Routing**: [`client/src/app/App.tsx`](../client/src/app/App.tsx) coordinates History API routing (`/`, `/auth`, `/dashboard`, `/tasks`, `/projects`, `/calendar`, `/analytics`, `/settings`), session restoration on mount (`GET /api/auth/me`), workspace synchronization, optimistic task mutations with rollback + error toasts, and global shortcuts (`Cmd+K` / `Ctrl+K`).
- **Error Resilience**: Root rendering in [`client/src/main.tsx`](../client/src/main.tsx) wraps `<App />` in [`ErrorBoundary`](../client/src/components/ui/ErrorBoundary.tsx). Failed requests display toast notifications rather than failing silently.
- **API Client (`client/src/lib/apiClient.ts`)**:
  - Sends `credentials: 'include'` on all requests so `HttpOnly` auth cookies travel automatically.
  - Reads the `taskhub_csrf` cookie and attaches `X-CSRF-Token` on `POST`, `PUT`, `PATCH`, and `DELETE`.
  - Uses a single-flight lock (`refreshPromise`) on `401` responses to call `POST /api/auth/refresh` once, retry the original request, and invoke `registerSessionExpiredHandler` only if refresh fails.
- **Design System**: Centralized tokens in [`client/src/styles/index.css`](../client/src/styles/index.css) with reusable primitives (`Button`, `Modal`, `EmptyState`, `Avatar`, `StatusBadge`, `ToastContainer`) in [`client/src/components/ui/`](../client/src/components/ui/).

---

## 3. Express Request Lifecycle & Middleware

```text
HTTP Request
  ├── helmet (security headers)
  ├── cors (allowlisted origins, credentials: true)
  ├── cookie-parser
  ├── express.json (1mb limit)
  └── /api routes
        ├── redisRateLimiter (IP fixed-window in Redis)
        ├── requireAuth (verifies JWT access token + Redis jti allowlist)
        ├── requireCsrf (timing-safe double-submit comparison for cookie auth)
        ├── validateParams / validateQuery / validateBody (Zod schemas)
        └── asyncHandler(controller) -> service -> MongoDB / Redis
  └── notFoundHandler -> errorHandler (normalized JSON error payload)
```

---

## 4. Authentication, Refresh Rotation & CSRF

Implemented across [`server/src/middleware/auth.ts`](../server/src/middleware/auth.ts), [`server/src/middleware/csrf.ts`](../server/src/middleware/csrf.ts), and [`server/src/services/authService.ts`](../server/src/services/authService.ts):

1. **Access & Refresh Cookies**:
   - `taskhub_session`: `HttpOnly`, `SameSite=Lax`, signed JWT valid for **15 minutes**, containing `{ sub, jti, familyId, type: 'access' }`. Active `jti` entries are stored in Redis (`taskhub:session:<jti>`) with a 15-minute TTL.
   - `taskhub_refresh`: `HttpOnly`, `SameSite=Lax`, signed JWT valid for **7 days**, containing `{ sub, jti, familyId, type: 'refresh' }`. Its SHA-256 hash is persisted in MongoDB (`RefreshTokenModel`).
   - `taskhub_csrf`: Readable `SameSite=Lax` token paired with cookie auth for double-submit CSRF checks (`X-CSRF-Token`).
   - `Secure` defaults to `true` in production (`NODE_ENV=production`) and `false` in development (`COOKIE_SECURE` overrides explicitly if needed).

2. **Refresh Token Rotation & Reuse Detection (`POST /api/auth/refresh`)**:
   - Validates signature and checks `RefreshTokenModel` by SHA-256 `tokenHash`.
   - If the token record is already marked `revokedAt` or `replacedByHash` (reused stolen token), **the entire `familyId` is revoked in MongoDB and its active Redis `jti` sessions are deleted**, returning `401 SESSION_REVOKED`.
   - On valid refresh, the old token is marked replaced and a new access + refresh token pair is issued under the same `familyId`.

3. **Logout & Password Change**:
   - `POST /api/auth/logout` deletes the Redis `jti`, revokes the refresh token family, and clears all auth cookies.
   - `POST /api/auth/password` verifies the current password with `bcryptjs`, updates `passwordHash`, revokes all existing user refresh families (`revokeAllUserSessions`), and issues a fresh session for the current client.

4. **Demo Account Isolation**:
   - Normal registration creates an owner `User` (`isDemo: false`) and a private `Workspace` with empty projects, tasks, and activities.
   - `POST /api/auth/demo` uses a concurrency-safe in-memory lock (`demoInitPromise`) to provision/fetch the isolated `alex@taskhub.io` demo user (`isDemo: true`) and idempotently seed demo data only for that demo workspace. Demo accounts cannot be logged into via `/api/auth/login` password auth.

---

## 5. Database Models & Tenant Isolation

All MongoDB models live in [`server/src/models/`](../server/src/models/):

- **`UserModel`**: `name`, unique lowercase `email`, `passwordHash` (`select: false`), `role`, `avatar`, `theme`, `isDemo`. Always stripped via `sanitizeUser()` before responses.
- **`WorkspaceModel`**: `name`, unique `ownerId`, `members[]` (`id`, `name`, `email`, `role`, `avatar`), `isDemo`, `seeded`.
- **`ProjectModel`**: `ownerId`, `workspaceId`, `name`, `description`, `status`, `dueDate`, `memberIds[]`. Compound indexes on `{ ownerId: 1, createdAt: -1 }`.
- **`TaskModel`**: `ownerId`, `workspaceId`, `code` (unique per `ownerId` via `{ ownerId: 1, code: 1 }`), `title`, `description`, `projectId`, `status`, `priority`, `dueDate`, `assigneeId`, embedded `subtasks[]` and `comments[]`, `completedAt`. Compound indexes on `{ ownerId: 1, status: 1, dueDate: 1 }` and `{ ownerId: 1, projectId: 1 }`.
- **`ActivityModel`**: `ownerId`, `workspaceId`, `actorId`, `actorName`, `actorAvatar`, `message`, optional `taskId`/`projectId`. Indexed on `{ ownerId: 1, createdAt: -1 }`.
- **`RefreshTokenModel`**: `userId`, `familyId`, `jti`, unique `tokenHash`, TTL index on `expiresAt`, `revokedAt`, `replacedByHash`.

Every service query filters strictly by `ownerId === req.auth.userId`. Task assignees (`assigneeId`) and project members (`memberIds`) are validated against the caller's `Workspace.members` + `ownerId`.

---

## 6. Redis Key Namespaces

Configured in [`server/src/config/redis.ts`](../server/src/config/redis.ts) and [`server/src/services/cacheService.ts`](../server/src/services/cacheService.ts):

- `taskhub:session:<jti>` — Active access-token allowlist entry (`15m` TTL)
- `taskhub:cache:<userId>:dashboard` — Cached dashboard payload (`45s` TTL)
- `taskhub:cache:<userId>:projects` — Cached project list (`45s` TTL)
- `taskhub:cache:<userId>:tasks` — Cached unfiltered task list (`45s` TTL)
- `taskhub:cache:<userId>:analytics` — Cached analytics summary (`60s` TTL)
- `taskhub:cache:index:<userId>` — Set of cached user keys for atomic invalidation on writes
- `taskhub:ratelimit:<scope>:<ip>:<window>` — Fixed-window rate-limit counter
- `taskhub:searches:<userId>` — Per-user recent Command Palette search terms (max 6)
- `taskhub:notif_read:<userId>` — ISO timestamp watermark for unread notification count
