# TaskHub REST API Documentation

Base URL: `/api`

---

## Authentication & Headers

- **Browser Authentication**: `POST /api/auth/register`, `POST /api/auth/login`, and `POST /api/auth/demo` set two cookies:
  - `taskhub_session` (`HttpOnly`, `SameSite=Lax`, signed JWT)
  - `taskhub_csrf` (readable by frontend JS for double-submit CSRF verification)
- **CSRF Requirement**: All cookie-authenticated mutating requests (`POST`, `PATCH`, `DELETE`) must include the header:
  - `X-CSRF-Token: <value of taskhub_csrf cookie>`
- **Bearer Fallback (CLI / API clients)**: Clients may alternatively pass `Authorization: Bearer <jwt>`.
- **Rate Limit Headers**: Rate-limited endpoints return `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`.
- **Cache Header**: Cached `GET` endpoints return `X-Cache: HIT` or `X-Cache: MISS`.

---

## Standard Error Format

All `4xx` and `5xx` API responses return JSON in the following format:

```json
{
  "error": "Human-readable message",
  "code": "ERROR_CODE",
  "details": {}
}
```

(`details` is included when validation errors or rate-limit metadata apply.)

Common codes: `BAD_REQUEST` (`400`), `VALIDATION_ERROR` (`400`), `INVALID_ID` (`400`), `INVALID_JSON` (`400`), `UNAUTHORIZED` (`401`), `SESSION_REVOKED` (`401`), `INVALID_TOKEN` (`401`), `FORBIDDEN` (`403`), `CSRF_INVALID` (`403`), `NOT_FOUND` (`404`), `ROUTE_NOT_FOUND` (`404`), `CONFLICT` (`409`), `DUPLICATE_KEY` (`409`), `RATE_LIMIT_EXCEEDED` (`429`), `INTERNAL_ERROR` (`500`).

---

## Health Endpoint

### `GET /api/health`
- **Auth**: None
- **Responses**:
  - `200 OK` when MongoDB and Redis are healthy
  - `503 Service Unavailable` when degraded
```json
{
  "status": "ok",
  "database": "mongodb",
  "redis": "redis",
  "redisHealthy": true
}
```
(`database` is `"mongodb"`, `"mongodb-memory-server"`, or `"disconnected"`; `redis` is `"redis"`, `"ioredis-mock"`, or `"disconnected"`.)

---

## Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
- **Auth**: None | **Rate Limit**: 20 requests / 60s
- **Request Body**:
  ```json
  {
    "name": "Alex Rivera",
    "email": "alex@company.com",
    "password": "password123"
  }
  ```
- **Response (`201 Created`)**: Sets `taskhub_session` & `taskhub_csrf` cookies and seeds initial workspace projects/tasks/activities.
  ```json
  {
    "user": {
      "id": "...",
      "name": "Alex Rivera",
      "email": "alex@company.com",
      "role": "Product Lead · TaskHub Workspace",
      "avatar": "...",
      "dailyDigest": true,
      "theme": "light"
    },
    "team": [ ... ]
  }
  ```

### `POST /api/auth/login`
- **Auth**: None | **Rate Limit**: 30 requests / 60s
- **Request Body**:
  ```json
  {
    "email": "alex@company.com",
    "password": "password123"
  }
  ```
- **Response (`200 OK`)**: Sets `taskhub_session` & `taskhub_csrf` cookies; returns `{ user, team }`.

### `POST /api/auth/demo`
- **Auth**: None | **Rate Limit**: 60 requests / 60s
- **Request Body**: None
- **Response (`200 OK`)**: Ensures demo account (`alex@taskhub.io`) exists, sets `taskhub_session` & `taskhub_csrf` cookies, returns `{ user, team }`.

### `GET /api/auth/me`
- **Auth**: Required
- **Response (`200 OK`)**: Ensures `taskhub_csrf` cookie is present and returns `{ user, team }`.

### `POST /api/auth/logout`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Revokes session `jti` in Redis, clears cookies, returns `{ "ok": true }`.

### `PATCH /api/auth/profile`
- **Auth**: Required | **CSRF**: Required
- **Request Body** (all fields optional):
  ```json
  {
    "name": "Alex Rivera",
    "email": "alex@company.com",
    "dailyDigest": true,
    "theme": "dark"
  }
  ```
- **Response (`200 OK`)**: `{ "user": { ... } }`

### `DELETE /api/auth/workspace`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Deletes all projects, tasks, and activities owned by the current user and invalidates cache. Returns `{ "ok": true }`.

---

## Dashboard Endpoint

### `GET /api/dashboard`
- **Auth**: Required | **Cache**: Redis (`45s` TTL, `X-Cache` header)
- **Response (`200 OK`)**:
  ```json
  {
    "kpis": {
      "completedThisWeek": 24,
      "completedDelta": "+14% vs last wk",
      "inProgress": 3,
      "dueTomorrow": 1,
      "overdue": 1,
      "sprintProgress": 78,
      "activeTaskCount": 6
    },
    "focusTasks": [ ... ],
    "projects": [ ... ],
    "activities": [ ... ]
  }
  ```

---

## Task Endpoints (`/api/tasks`)

### `GET /api/tasks`
- **Auth**: Required | **Cache**: Redis (`45s` TTL when no query filters)
- **Query Params** (optional): `status`, `projectId`, `search`
- **Response (`200 OK`)**: `{ "tasks": [ ... ] }`

### `POST /api/tasks`
- **Auth**: Required | **CSRF**: Required | **Rate Limit**: 60 requests / 60s
- **Request Body**:
  ```json
  {
    "title": "Ship Redis cache metrics",
    "description": "Optional details",
    "projectId": "<owned project id>",
    "status": "To Do",
    "priority": "Medium",
    "dueDate": "2026-12-15",
    "assigneeId": "member-alex"
  }
  ```
- **Response (`201 Created`)**: `{ "task": { ... } }`

### `GET /api/tasks/:id`
- **Auth**: Required
- **Response (`200 OK`)**: `{ "task": { ... } }`

### `PATCH /api/tasks/:id`
- **Auth**: Required | **CSRF**: Required
- **Request Body** (all fields optional): `title`, `description`, `projectId`, `status` (`To Do` | `In Progress` | `Completed`), `priority` (`High` | `Medium` | `Low` | `Overdue`), `dueDate` (`YYYY-MM-DD`), `assigneeId`, `subtasks` (`[{ id, title, completed }]`)
- **Response (`200 OK`)**: `{ "task": { ... } }`

### `DELETE /api/tasks/:id`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: `{ "ok": true }`

### `POST /api/tasks/:id/comments`
- **Auth**: Required | **CSRF**: Required
- **Request Body**: `{ "text": "Comment message" }`
- **Response (`201 Created`)**: `{ "task": { ... } }`

---

## Project Endpoints (`/api/projects`)

### `GET /api/projects`
- **Auth**: Required | **Cache**: Redis (`45s` TTL, `X-Cache` header)
- **Response (`200 OK`)**: `{ "projects": [ { ..., "completedTasks": 2, "totalTasks": 4 } ] }`

### `POST /api/projects`
- **Auth**: Required | **CSRF**: Required | **Rate Limit**: 30 requests / 60s
- **Request Body**:
  ```json
  {
    "name": "Mobile Sync Engine",
    "description": "Optional summary",
    "status": "On track",
    "dueDate": "2026-12-28",
    "memberIds": ["member-alex", "member-sofia"]
  }
  ```
- **Response (`201 Created`)**: `{ "project": { ... } }`

### `PATCH /api/projects/:id`
- **Auth**: Required | **CSRF**: Required
- **Request Body**: Partial project fields (`name`, `description`, `status`, `dueDate`, `memberIds`)
- **Response (`200 OK`)**: `{ "project": { ... } }`

### `DELETE /api/projects/:id`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Deletes the project and its tasks, invalidates cache, returns `{ "ok": true }`.

---

## Analytics, Search & Notifications

### `GET /api/analytics`
- **Auth**: Required | **Cache**: Redis (`60s` TTL, `X-Cache` header)
- **Response (`200 OK`)**: Returns `{ rangeLabel, metrics, peakLabel, dailyVelocity, activities }`.

### `GET /api/search`
- **Auth**: Required
- **Query Params**: `q` (search term), `save` (`"true"` | `"false"`, stores term in Redis recent searches list)
- **Response (`200 OK`)**: `{ "tasks": [ ... ], "projects": [ ... ], "recentSearches": [ ... ] }`

### `GET /api/notifications`
- **Auth**: Required
- **Response (`200 OK`)**: `{ "unreadCount": 3, "items": [ ... ] }`

### `POST /api/notifications/read`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Updates Redis notification watermark timestamp, returns `{ "ok": true }`.
