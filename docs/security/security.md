# TaskHub Security Architecture

> **Note:** Earlier prototype metadata referenced Firebase/Firestore security rules. TaskHub now runs on MongoDB, Express, and Redis, and all security controls are enforced in the Express middleware, Zod validators, and Mongoose queries documented below.

---

## 1. Authentication & Session Management

- **HttpOnly Cookie Transport**: On registration, login, or demo login, the Express server issues a signed JWT stored in an `HttpOnly`, `SameSite=Lax` cookie (`taskhub_session`) with a 7-day TTL.
- **No Frontend Token Storage**: JWTs are never returned to or stored in browser JavaScript memory, `localStorage`, or `sessionStorage`, mitigating token theft via XSS.
- **Redis Session Allowlist / Revocation**: Each JWT includes a random 128-bit `jti` claim stored in Redis (`taskhub:session:<jti>`). Every authenticated request verifies both the JWT signature and that the `jti` is still active in Redis. `POST /api/auth/logout` deletes the `jti` from Redis and clears cookies.
- **Cookie Security Flag**: `Secure` is enabled automatically when `NODE_ENV=production` (overridable via `COOKIE_SECURE=false` only for local plain-HTTP testing).
- **Password Hashing**: Passwords are hashed using `bcryptjs` with a cost factor of `10`. The demo user (`alex@taskhub.io`) is seeded with a random 24-byte unloginable password hash so it can only be accessed via the explicit `/api/auth/demo` flow.

---

## 2. CSRF Protection

- Cookie-authenticated mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) pass through `requireCsrf` ([server/src/middleware/csrf.ts](../../server/src/middleware/csrf.ts)).
- The server sets a readable `taskhub_csrf` cookie (`SameSite=Lax`) alongside `taskhub_session`.
- The frontend `apiClient` reads `taskhub_csrf` and sends it in the `X-CSRF-Token` header on mutating requests.
- `requireCsrf` compares the header and cookie values using `crypto.timingSafeEqual` and rejects mismatches with `403 CSRF_INVALID`.

---

## 3. Tenant & Data Isolation

- Every `Project`, `Task`, and `Activity` document in MongoDB includes an indexed `ownerId` field matching the authenticated user's `User._id`.
- All queries, updates, and deletions scope explicitly by `{ _id, ownerId }` or `{ ownerId }` inside backend services ([projectService.ts](../../server/src/services/projectService.ts), [taskService.ts](../../server/src/services/taskService.ts), [activityService.ts](../../server/src/services/activityService.ts)).
- Creating or moving a task verifies that the target `projectId` is a valid `ObjectId` owned by the requesting `ownerId`.
- User profile responses pass through `sanitizeUser()` to strip `passwordHash` and internal fields.

---

## 4. Input Validation & Payload Limits

- Request bodies are validated before reaching controllers using Zod schemas in [server/src/validators/](../../server/src/validators/):
  - Strict string trimming and max length constraints (e.g., task titles `<= 200`, descriptions `<= 2000`, comments `<= 1000`).
  - Enum enforcement on task/project statuses and priorities.
  - Strict `YYYY-MM-DD` date regex checks.
  - Bounded `subtasks` (`<= 50`) and `memberIds` (`<= 10`) arrays.
- `express.json({ limit: '1mb' })` prevents oversized JSON payloads.
- Mongoose ObjectIds are validated with `mongoose.isValidObjectId` before querying.

---

## 5. HTTP Hardening, CORS & Rate Limiting

- **Helmet**: Applied globally for security headers (`contentSecurityPolicy` and `frameguard` relaxed for preview iframe compatibility).
- **CORS**: Restricted to `http://localhost:*`, `http://127.0.0.1:*`, `*.run.app`, `CLIENT_URL`, and optional `APP_URL` with `credentials: true`. Wildcard `*` origins are never used.
- **Redis Fixed-Window Rate Limiting** ([rateLimit.ts](../../server/src/middleware/rateLimit.ts)):
  - `POST /api/auth/register`: 20 requests / 60s per IP
  - `POST /api/auth/login`: 30 requests / 60s per IP
  - `POST /api/auth/demo`: 60 requests / 60s per IP
  - `POST /api/tasks`: 60 requests / 60s per IP
  - `POST /api/projects`: 30 requests / 60s per IP
- **Error Sanitization**: In production (`NODE_ENV=production`), unhandled `500` errors return a generic error message without stack traces or internal database details.

---

## 6. Secret & Environment Hygiene

- Required configuration (`MONGODB_URI`, and in production `REDIS_URL` and `JWT_SECRET`) is validated on startup via [env.ts](../../server/src/config/env.ts).
- Production startup rejects missing or placeholder `JWT_SECRET` values as well as `MONGODB_URI=memory`.
- `.env` files are excluded from Git via `.gitignore`.
