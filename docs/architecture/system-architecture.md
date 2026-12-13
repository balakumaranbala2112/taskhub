# TaskHub System Architecture

This document describes the runtime architecture of the TaskHub `client/` + `server/` monorepo across the React frontend, Express API, MongoDB persistence layer, Redis cache/session layer, and local Docker infrastructure.

---

## 1. Monorepo Architecture

TaskHub is organized into two independent TypeScript/Node packages:

- **`client/` (React 19 + Vite 8)**: Runs on `http://localhost:5173` in development and proxies `/api/*` requests to `http://localhost:3000`. Builds static production assets to `client/dist/`.
- **`server/` (Express 4 + Mongoose 9 + ioredis)**: Runs on `http://localhost:3000` (`http://localhost:3000/api`) with zero runtime or build dependency on Vite. Bundles to `server/dist/index.js` for production.

---

## 2. Frontend-to-Backend Communication

- The frontend uses a centralized fetch wrapper in [client/src/lib/apiClient.ts](../../client/src/lib/apiClient.ts).
- Requests default to relative `/api/...` paths (handled by Vite's dev proxy in development or same-origin Express in combined production) and optionally prefix `VITE_API_BASE_URL` for split-origin production deployments.
- Every request sets `credentials: 'include'` so the browser sends the `HttpOnly` `taskhub_session` cookie automatically.
- For state-changing HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`), `apiClient` reads the `taskhub_csrf` cookie and attaches it in the `X-CSRF-Token` request header.
- On initial mount, [client/src/app/App.tsx](../../client/src/app/App.tsx) calls `GET /api/auth/me` via `authService.getSession()` to restore authenticated sessions across browser reloads.

---

## 3. Express API Architecture

Request flow through `server/src/`:

```text
HTTP Request
    │
    ▼
Routes (server/src/routes/)
    │
    ▼
Middleware (rateLimit, requireAuth, requireCsrf, validateBody)
    │
    ▼
Controllers (server/src/controllers/)
    │
    ▼
Services (server/src/services/)
    │
    ▼
Models (server/src/models/) ──► MongoDB / Redis
```

1. **Entry & Lifecycle** ([server/src/index.ts](../../server/src/index.ts)):
   - Validates environment variables via `loadEnv()`.
   - Configures `helmet`, `cors` (with `credentials: true` and allowlisted origins including `CLIENT_URL`), `cookie-parser`, and `express.json({ limit: '1mb' })`.
   - Connects to MongoDB (`initDatabase`) and Redis (`initRedis`), then ensures the demo user and seed workspace exist (`ensureDemoUser`).
   - Mounts `/api` routes. In production, serves `client/dist` if present alongside `server/`; otherwise responds strictly as an API server.
   - Handles `SIGINT`/`SIGTERM` for graceful shutdown.
2. **Routing, Validation & Controllers**:
   - Routes attach `redisRateLimiter`, `requireAuth`, `requireCsrf`, `validateBody`, and wrap controllers in `asyncHandler`.
   - Controllers invoke domain services, set `X-Cache` / auth cookies, and return JSON.
3. **Services & Models**:
   - Services implement business rules, Mongoose queries, Redis cache-aside reads/writes/invalidation, activity logging, and KPI/analytics aggregation.

---

## 4. Middleware Execution Order

1. `helmet`
2. `cors` (allowlists `localhost:*`, `127.0.0.1:*`, `*.run.app`, `CLIENT_URL`, and optional `APP_URL` with `credentials: true`)
3. `cookie-parser`
4. `express.json({ limit: '1mb' })`
5. Protected API routes: `redisRateLimiter` -> `requireAuth` -> `requireCsrf` -> `validateBody(schema)` -> `asyncHandler(controller)`
6. `notFoundHandler` -> `errorHandler`

---

## 5. MongoDB Data Persistence

- Configured in [server/src/config/db.ts](../../server/src/config/db.ts).
- Connects directly to `MONGODB_URI` via Mongoose (`serverSelectionTimeoutMS: 5000`).
- In development/test only, `MONGODB_URI=memory` starts an ephemeral `mongodb-memory-server` instance. Production mode strictly requires a real persistent MongoDB URI.
- All workspace collections (`Project`, `Task`, `Activity`) store an indexed `ownerId` and scope every query and mutation by `ownerId`.

---

## 6. Redis Caching, Sessions, Rate Limiting & Watermarks

Configured in [server/src/config/redis.ts](../../server/src/config/redis.ts) and [server/src/services/cacheService.ts](../../server/src/services/cacheService.ts):

- Connects to `REDIS_URL` via `ioredis` and validates connectivity with `PING`. In development when `REDIS_URL` is unset, `ioredis-mock` runs in memory and `/api/health` explicitly reports `"redis": "ioredis-mock"`.
- Key namespaces: `taskhub:session:<jti>`, `taskhub:cache:<userId>:*`, `taskhub:cache:index:<userId>`, `taskhub:ratelimit:*`, `taskhub:searches:<userId>`, `taskhub:notif_read:<userId>`.

---

## 7. Local Docker Infrastructure

[docker-compose.yml](../../docker-compose.yml) defines:
- `mongodb` (`mongo:7`, port `27017`, volume `taskhub_mongo_data`, `mongosh` ping healthcheck)
- `redis` (`redis:7-alpine`, port `6379`, AOF enabled, volume `taskhub_redis_data`, `redis-cli ping` healthcheck)
