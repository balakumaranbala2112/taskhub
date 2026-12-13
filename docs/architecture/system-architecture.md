# TaskHub System Architecture

This document describes the actual runtime architecture of TaskHub across the React frontend, Express API, MongoDB persistence layer, Redis cache/session layer, and local Docker infrastructure.

---

## 1. High-Level Architecture

TaskHub is a single-repository full-stack TypeScript application:

- **Development mode (`npm run dev`)**: `tsx server/index.ts` boots the Express server and mounts Vite's development middleware (`middlewareMode: true`, `appType: 'spa'`) on the same HTTP port (`process.env.PORT`, default `3000`). Both `/api/*` endpoints and the React SPA are served from the same origin.
- **Production mode (`npm run build && npm run start`)**: Vite builds static client assets into `dist/`, `esbuild` bundles the backend into `dist-server/index.js`, and Express serves `/api/*` alongside `dist/` static files with a SPA fallback to `dist/index.html`.

---

## 2. Frontend-to-Backend Communication

- The frontend uses a centralized fetch wrapper in [apiClient.ts](../../src/lib/apiClient.ts).
- Every request sets `credentials: 'include'` so the browser sends the `HttpOnly` `taskhub_session` cookie automatically.
- For state-changing HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`), `apiClient` reads the `taskhub_csrf` cookie and attaches it in the `X-CSRF-Token` request header.
- Feature services (`src/features/*/ *Service.ts`) wrap domain endpoints and throw `ApiError` with HTTP status and backend error code when responses are non-2xx.
- On initial mount, [App.tsx](../../src/app/App.tsx) calls `GET /api/auth/me` via `authService.getSession()` to restore authenticated sessions across browser reloads without storing JWTs in JavaScript memory or Web Storage.

---

## 3. Express API Architecture

The backend follows a strict layered architecture under `server/`:

1. **Entry & Lifecycle** ([server/index.ts](../../server/index.ts)):
   - Validates environment variables via `loadEnv()`.
   - Configures `helmet`, `cors` (with `credentials: true` and allowlisted origins), `cookie-parser`, and `express.json({ limit: '1mb' })`.
   - Connects to MongoDB (`initDatabase`) and Redis (`initRedis`), then ensures the demo user and seed workspace exist (`ensureDemoUser`).
   - Mounts `/api` routes, Vite/static serving, and centralized `errorHandler`.
   - Handles `SIGINT`/`SIGTERM` for graceful shutdown of HTTP server, Redis, and Mongoose.
2. **Routing** ([server/routes/index.ts](../../server/routes/index.ts), [authRoutes.ts](../../server/routes/authRoutes.ts), [workspaceRoutes.ts](../../server/routes/workspaceRoutes.ts)):
   - Defines HTTP endpoints and attaches per-route middleware (`redisRateLimiter`, `requireAuth`, `requireCsrf`, `validateBody`).
   - Wraps every async controller with `asyncHandler` so rejected promises forward cleanly to Express error middleware.
3. **Validation** ([server/validators/](../../server/validators/)):
   - Zod schemas enforce field types, string lengths, date formats (`YYYY-MM-DD`), and enum values before controllers execute.
4. **Controllers** ([server/controllers/](../../server/controllers/)):
   - Extract validated inputs, authenticated `req.user`, and query parameters; invoke services; set response headers (`X-Cache`, cookies); and return JSON payloads.
5. **Services** ([server/services/](../../server/services/)):
   - Implement business rules, Mongoose queries, Redis cache-aside reads/writes/invalidation, activity logging, and KPI/analytics aggregation.
6. **Models** ([server/models/](../../server/models/)):
   - Mongoose schemas and indexes for `User`, `Project`, `Task`, and `Activity`.

---

## 4. Middleware Execution Order

### Global Request Pipeline
1. `helmet` (security headers; CSP/frameguard disabled for local iframe compatibility)
2. `cors` (allowlist localhost, `127.0.0.1`, `.run.app`, or `APP_URL` with `credentials: true`)
3. `cookie-parser` (populates `req.cookies`)
4. `express.json({ limit: '1mb' })`

### Protected API Pipeline (`/api/auth/logout`, `/api/auth/profile`, `/api/auth/workspace`, and all `/api/*` workspace routes)
1. `redisRateLimiter` (where configured on auth and mutation routes)
2. `requireAuth` (`server/middleware/auth.ts`):
   - Extracts JWT from `taskhub_session` cookie (or `Authorization: Bearer` header).
   - Verifies JWT signature and expiration.
   - Checks `taskhub:session:<jti>` in Redis.
   - Loads user via `findUserById(decoded.sub)` and populates `req.user`, `req.tokenJti`, and `req.authTransport`.
3. `requireCsrf` (`server/middleware/csrf.ts`):
   - For cookie-authenticated requests using mutating methods (`POST`, `PUT`, `PATCH`, `DELETE`), performs constant-time comparison between `req.cookies.taskhub_csrf` and `req.headers['x-csrf-token']`.
4. `validateBody(schema)` (`server/middleware/validate.ts`):
   - Parses `req.body` with Zod and forwards `VALIDATION_ERROR` (`400`) on failure.
5. Route controller wrapped in `asyncHandler`
6. `notFoundHandler` (for unmatched `/api/*` routes) -> `errorHandler`

---

## 5. MongoDB Data Persistence

- Configured in [db.ts](../../server/config/db.ts).
- Connects directly to `MONGODB_URI` using Mongoose with `serverSelectionTimeoutMS: 5000`.
- Registers connection listeners (`error`, `disconnected`, `reconnected`) for operational visibility.
- Startup fails fast if `MONGODB_URI` is missing or unreachable — there is no silent in-memory fallback.
- Every workspace entity (`Project`, `Task`, `Activity`) stores `ownerId` (indexed) and filters all reads/updates/deletes by `ownerId`.
- Creating or updating a task verifies the target `projectId` exists and belongs to the same `ownerId`. Deleting a project cascades deletion to its owned tasks.

---

## 6. Redis Caching, Sessions, Rate Limiting & Watermarks

Configured in [redis.ts](../../server/config/redis.ts) and [cacheService.ts](../../server/services/cacheService.ts):

- **Real Redis vs `ioredis-mock`**:
  - If `REDIS_URL` is provided, `ioredis` connects and validates connectivity with `PING`. Startup fails visibly if `REDIS_URL` is unreachable.
  - In non-production environments where `REDIS_URL` is omitted, `ioredis-mock` runs in memory and `/api/health` explicitly reports `"redis": "ioredis-mock"`.
- **Key Namespaces**:
  - `taskhub:session:<jti>` — Active JWT session IDs (TTL: 7 days)
  - `taskhub:cache:<userId>:dashboard` — Cached dashboard summary (TTL: 45s)
  - `taskhub:cache:<userId>:tasks` — Cached unfiltered task list (TTL: 45s)
  - `taskhub:cache:<userId>:projects` — Cached project summaries (TTL: 45s)
  - `taskhub:cache:<userId>:analytics` — Cached analytics summary (TTL: 60s)
  - `taskhub:cache:index:<userId>` — Redis Set tracking per-user cache keys for targeted invalidation on mutations
  - `taskhub:ratelimit:<bucket>:<ip>` — Fixed-window rate-limit counters
  - `taskhub:searches:<userId>` — Redis List of up to 6 recent Command Palette searches (TTL: 14 days)
  - `taskhub:notif_read:<userId>` — ISO timestamp watermark for unread notification count (TTL: 30 days)

---

## 7. Centralized Error Handling

Implemented in [AppError.ts](../../server/utils/AppError.ts), [asyncHandler.ts](../../server/utils/asyncHandler.ts), and [errorHandler.ts](../../server/middleware/errorHandler.ts):

- Operational errors throw `AppError(statusCode, code, message, details)`.
- `errorHandler` normalizes `AppError`, Zod `ZodError`, Mongoose `ValidationError` / `CastError`, Mongo duplicate-key (`11000` -> `409`), malformed JSON (`400`), and unexpected errors (`500`, hiding internal details in production) into:
  ```json
  {
    "error": "Human-readable error message",
    "code": "MACHINE_READABLE_CODE",
    "details": []
  }
  ```

---

## 8. Local Docker Infrastructure

[docker-compose.yml](../../docker-compose.yml) defines two infrastructure services for local development:

- **`mongodb` (`mongo:7`)**: Exposed on `27017:27017`, persisted via named volume `taskhub_mongo_data`, with `mongosh` ping health check.
- **`redis` (`redis:7-alpine`)**: Exposed on `6379:6379`, running `redis-server --appendonly yes`, persisted via named volume `taskhub_redis_data`, with `redis-cli ping` health check.
