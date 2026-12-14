# TaskHub REST API Documentation

Base URL: `/api`

---

## Authentication, Cookies & Headers

- **Browser Auth**: Auth endpoints (`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `POST /api/auth/refresh`, `POST /api/auth/password`) set:
  - `taskhub_session` (`HttpOnly`, `SameSite=Lax`, 15m JWT access token)
  - `taskhub_refresh` (`HttpOnly`, `SameSite=Lax`, 7d rotating JWT refresh token)
  - `taskhub_csrf` (readable `SameSite=Lax` CSRF token)
- **CSRF Header**: All cookie-authenticated mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) except login/register/demo/refresh require:
  - `X-CSRF-Token: <value of taskhub_csrf cookie>`
- **Bearer Fallback**: API clients may also pass `Authorization: Bearer <access_jwt>` (CSRF is waived when using Bearer auth).
- **Cache Header**: Cached `GET` endpoints return `X-Cache: HIT` or `X-Cache: MISS`.
- **Rate Limit Headers**: Rate-limited routes return `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`.

---

## Standard Error Format

All `4xx` and `5xx` responses return:

```json
{
  "success": false,
  "message": "Human-readable error summary",
  "error": "Human-readable error summary",
  "code": "VALIDATION_ERROR",
  "errors": [
    {
      "field": "password",
      "message": "Password must be at least 8 characters."
    }
  ]
}
```

(`errors` is included on request validation failures.)

Common codes: `VALIDATION_ERROR` (`400`), `INVALID_ID` (`400`), `INVALID_JSON` (`400`), `INVALID_MEMBER` (`400`), `INVALID_ASSIGNEE` (`400`), `UNAUTHORIZED` (`401`), `SESSION_REVOKED` (`401`), `INVALID_TOKEN` (`401`), `CSRF_INVALID` (`403`), `NOT_FOUND` (`404`), `ROUTE_NOT_FOUND` (`404`), `CONFLICT` (`409`), `DUPLICATE_KEY` (`409`), `RATE_LIMIT_EXCEEDED` (`429`), `INTERNAL_ERROR` (`500`).

---

## Health Endpoint

### `GET /api/health`
- **Auth**: None
- **Responses**: `200 OK` (healthy) or `503 Service Unavailable` (degraded)

```json
{
  "status": "ok",
  "database": "mongodb",
  "redis": "redis",
  "redisHealthy": true
}
```

---

## Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
- **Auth**: None | **Rate Limit**: 20 requests / 60s
- **Body**: `{ "name": string (min 2), "email": string, "password": string (min 8, >=1 letter & >=1 number) }`
- **Response (`201 Created`)**: Creates the user and an **empty** owner-only workspace (no seeded projects or tasks). Returns `{ user, team, workspace }`.

### `POST /api/auth/login`
- **Auth**: None | **Rate Limit**: 30 requests / 60s
- **Body**: `{ "email": string, "password": string }`
- **Response (`200 OK`)**: Returns `{ user, team, workspace }`. Demo accounts cannot log in through this endpoint (`401`).

### `POST /api/auth/demo`
- **Auth**: None | **Rate Limit**: 60 requests / 60s
- **Response (`200 OK`)**: Initializes/retrieves the isolated demo workspace (`alex@taskhub.io`) idempotently and returns `{ user, team, workspace }`.

### `POST /api/auth/refresh`
- **Auth**: `taskhub_refresh` cookie
- **Response (`200 OK`)**: Rotates the refresh token (with reuse detection) and issues a new `taskhub_session`, `taskhub_refresh`, and `taskhub_csrf` cookie. Returns `{ ok: true, user, team, workspace }`.

### `GET /api/auth/me`
- **Auth**: Required (`taskhub_session` or Bearer)
- **Response (`200 OK`)**: Ensures `taskhub_csrf` cookie exists and returns `{ user, team, workspace }`.

### `POST /api/auth/password`
- **Auth**: Required | **CSRF**: Required
- **Body**: `{ "currentPassword": string, "newPassword": string (min 8, letter + number) }`
- **Response (`200 OK`)**: Updates password, revokes all prior refresh token families, issues a fresh session, and returns `{ ok: true }`.

### `POST /api/auth/logout`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Revokes active Redis `jti` and MongoDB refresh token family, clears cookies, returns `{ ok: true }`.

### `PATCH /api/auth/profile`
- **Auth**: Required | **CSRF**: Required
- **Body** (all optional): `{ "name"?: string, "email"?: string, "role"?: string, "theme"?: "light" | "dark" }`
- **Response (`200 OK`)**: Returns `{ user, team }`.

### `DELETE /api/auth/workspace`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Deletes all projects, tasks, and activities owned by the authenticated user and clears cached Redis keys. Returns `{ ok: true }`.

---

## Dashboard & Analytics

### `GET /api/dashboard`
- **Auth**: Required | **Cache**: Redis (`45s` TTL)
- **Response (`200 OK`)**:
```json
{
  "kpis": {
    "completedThisWeek": 0,
    "completedTotal": 0,
    "completedDelta": "No change vs prior wk",
    "inProgress": 0,
    "dueToday": 0,
    "dueTomorrow": 0,
    "overdue": 0,
    "sprintProgress": 0,
    "totalTaskCount": 0,
    "activeTaskCount": 0
  },
  "focusTasks": [],
  "projects": [],
  "activities": []
}
```

### `GET /api/analytics`
- **Auth**: Required | **Cache**: Redis (`60s` TTL)
- **Response (`200 OK`)**: Real metrics over the trailing 7 UTC days:
```json
{
  "rangeLabel": "Dec 8 – Dec 14",
  "metrics": {
    "completionRate": 0,
    "completionDelta": "0 of 0 total tasks",
    "averageCycleTime": "—",
    "cycleDelta": "No completed tasks yet",
    "tasksShipped": 0,
    "completedLast7Days": 0,
    "memberCount": 1
  },
  "peakLabel": "No completed tasks in the last 7 days",
  "dailyVelocity": [
    { "date": "2026-12-08", "day": "Tue", "count": 0, "isWeekend": false }
  ],
  "activities": []
}
```

---

## Tasks (`/api/tasks`)

### `GET /api/tasks`
- **Auth**: Required | **Cache**: Redis (`45s` TTL when unfiltered)
- **Query Params** (optional): `status` (`To Do` | `In Progress` | `Completed`), `priority` (`High` | `Medium` | `Low` | `Overdue`), `projectId` (ObjectId), `search` (max 100 chars), `sortBy` (`dueDate` | `createdAt` | `priority` | `title`), `sortOrder` (`asc` | `desc`), `page` (`>= 1`), `limit` (`1..100`)
- **Response (`200 OK`)**: `{ "tasks": [ ... ], "pagination": { "page": 1, "limit": 50, "total": 0, "totalPages": 1 } }`

### `POST /api/tasks`
- **Auth**: Required | **CSRF**: Required | **Rate Limit**: 60 requests / 60s
- **Body**: `{ "title": string, "description"?: string, "projectId": ObjectId, "status"?: TaskStatus, "priority"?: TaskPriority, "dueDate": "YYYY-MM-DD" (real calendar date), "assigneeId"?: string (must belong to caller workspace) }`
- **Response (`201 Created`)**: `{ "task": { ... } }`

### `GET /api/tasks/:id`
- **Auth**: Required (`:id` validated as ObjectId, scoped by `ownerId`)
- **Response (`200 OK`)**: `{ "task": { ... } }`

### `PATCH /api/tasks/:id`
- **Auth**: Required | **CSRF**: Required
- **Body** (all optional): `title`, `description`, `projectId`, `status`, `priority`, `dueDate` (valid calendar date), `assigneeId` (workspace member), `subtasks` (`[{ id, title, completed }]`)
- **Response (`200 OK`)**: `{ "task": { ... } }`

### `DELETE /api/tasks/:id`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: `{ "ok": true }`

### `POST /api/tasks/:id/comments`
- **Auth**: Required | **CSRF**: Required
- **Body**: `{ "text": string (1..1000 chars) }`
- **Response (`201 Created`)**: `{ "task": { ... } }`

---

## Projects (`/api/projects`)

### `GET /api/projects`
- **Auth**: Required | **Cache**: Redis (`45s` TTL)
- **Response (`200 OK`)**: `{ "projects": [ { ..., "completedTasks": 0, "totalTasks": 0 } ] }`

### `GET /api/projects/:id`
- **Auth**: Required | **ObjectId** param validated
- **Response (`200 OK`)**: `{ "project": { ... } }`

### `POST /api/projects`
- **Auth**: Required | **CSRF**: Required | **Rate Limit**: 30 requests / 60s
- **Body**: `{ "name": string, "description"?: string, "status"?: ProjectStatus, "dueDate": "YYYY-MM-DD" (real calendar date), "memberIds"?: string[] (workspace members) }`
- **Response (`201 Created`)**: `{ "project": { ... } }`

### `PATCH /api/projects/:id`
- **Auth**: Required | **CSRF**: Required
- **Body**: Partial `name`, `description`, `status`, `dueDate`, `memberIds`
- **Response (`200 OK`)**: `{ "project": { ... } }`

### `DELETE /api/projects/:id`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Cascade-deletes project tasks, clears cache, returns `{ "ok": true }`.

---

## Search & Notifications

### `GET /api/search`
- **Auth**: Required
- **Query Params**: `q` (search string), `save` (`"true"` | `"false"`, saves term in Redis recent searches)
- **Response (`200 OK`)**: `{ "tasks": [ ... ], "projects": [ ... ], "recentSearches": [ ... ] }`

### `GET /api/notifications`
- **Auth**: Required
- **Response (`200 OK`)**: `{ "unreadCount": 0, "items": [ ... ] }`

### `POST /api/notifications/read`
- **Auth**: Required | **CSRF**: Required
- **Response (`200 OK`)**: Updates Redis notification watermark timestamp, returns `{ "ok": true }`.
