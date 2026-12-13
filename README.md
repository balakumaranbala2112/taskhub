# TaskHub

A full-stack TypeScript task and project management application built on the MERN stack (MongoDB, Express, React, Node.js) with Redis caching, session management, and rate limiting.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Screenshots](#screenshots)
3. [Features](#features)
4. [Technology Stack](#technology-stack)
5. [Architecture Overview](#architecture-overview)
6. [Project Folder Structure](#project-folder-structure)
7. [Prerequisites](#prerequisites)
8. [Installation](#installation)
9. [Environment Configuration](#environment-configuration)
10. [MongoDB Setup](#mongodb-setup)
11. [Redis Setup](#redis-setup)
12. [Docker Compose Instructions](#docker-compose-instructions)
13. [Running Locally from a Fresh Clone](#running-locally-from-a-fresh-clone)
14. [Building and Running in Production](#building-and-running-in-production)
15. [API Documentation](#api-documentation)
16. [Authentication & Security](#authentication--security)
17. [Database Models](#database-models)
18. [Troubleshooting](#troubleshooting)
19. [Git Workflow & Contributing](#git-workflow--contributing)
20. [License](#license)

---

## Project Overview

TaskHub provides a focused workspace for individuals and small teams to organize projects, track tasks across list, Kanban board, and calendar views, monitor weekly throughput, and search across their workspace using a global command palette (`⌘K` / `Ctrl+K`).

The backend runs a layered Express + TypeScript API backed by **MongoDB** (via Mongoose) for persistent storage and **Redis** (via `ioredis`) for response caching, JWT session revocation, fixed-window rate limiting, recent search history, and notification read watermarks.

---

## Screenshots

> **Note:** Add actual captured screenshots to `docs/screenshots/` and replace the placeholder paths below when publishing.

| View | Expected Screenshot Path | Description |
| :--- | :--- | :--- |
| Landing Page | `docs/screenshots/landing.png` | Public marketing view with product preview and theme toggle |
| Dashboard | `docs/screenshots/dashboard.png` | KPI cards, sprint progress ring, today's focus, projects, and activity |
| My Tasks (List & Board) | `docs/screenshots/tasks-board.png` | Toggleable list view and drag-and-drop Kanban board |
| Task Detail Drawer | `docs/screenshots/task-drawer.png` | Slide-over task editor with subtasks and activity comments |
| Calendar & Analytics | `docs/screenshots/analytics.png` | Monthly deadline calendar and 7-day velocity chart |

---

## Features

- **Public Landing & Auth Flows**: Landing page, email/password sign-up and sign-in, and one-click live demo workspace (`/api/auth/demo`).
- **Persistent Sessions**: `HttpOnly` cookie-based JWT sessions verified against Redis and restored automatically via `GET /api/auth/me` on browser refresh.
- **Dashboard**: Sprint progress ring, weekly completion KPIs, overdue tracking, today's focus list, active project summaries, and recent workspace activity.
- **Task Management**: Create, update, complete, and delete tasks; switch between List and drag-and-drop Kanban Board views; manage subtasks and threaded comments in the Task Detail Drawer.
- **Project Management**: Create and filter projects with status tracking (`On track`, `In review`, `At risk`), progress rings, and team member assignments.
- **Calendar View**: Monthly deadline grid showing tasks and project due dates with quick-create on any day.
- **Analytics & Activity**: 7-day velocity bar chart, completion rate metrics, and chronological workspace activity log.
- **Command Palette (`⌘K` / `Ctrl+K`)**: Instant task/project search, quick actions (`Shift+C` to create task), view navigation, and Redis-backed recent searches.
- **Notifications**: Activity feed with Redis-backed unread watermark tracking.
- **Settings & Themes**: Profile management, light/dark theme polarity, daily digest preference, sign out, and workspace data reset.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Backend**: Node.js, Express 4, TypeScript (`tsx` in development, `esbuild` bundle in production), Zod, Helmet, CORS, `cookie-parser`
- **Database**: MongoDB 7 with Mongoose 9 ODM
- **Cache & Session Store**: Redis 7 (`ioredis`, with optional `ioredis-mock` in development when `REDIS_URL` is unset)
- **Authentication & Crypto**: JSON Web Tokens (`jsonwebtoken`) in `HttpOnly` cookies, `bcryptjs` password hashing, double-submit CSRF token protection

---

## Architecture Overview

```
Browser (React 19 + Vite)
   │  fetch(..., { credentials: 'include', headers: { 'X-CSRF-Token': ... } })
   ▼
Express Server (server/index.ts)
   ├── Middleware: helmet, cors, cookie-parser, express.json, requireAuth, requireCsrf, redisRateLimiter
   ├── Routes (server/routes/*) -> Validators (Zod) -> Controllers -> Services
   ├── MongoDB (Mongoose): Users, Projects, Tasks, Activities
   └── Redis (ioredis): Active session JTIs, dashboard/tasks/projects/analytics cache,
                        rate limits, recent searches, notification read watermarks
```

Detailed documentation:
- [System Architecture](docs/architecture/system-architecture.md)
- [API Documentation](docs/api/api-documentation.md)
- [Security Architecture](docs/security/security.md)

---

## Project Folder Structure

```text
taskhub/
├── docs/
│   ├── api/
│   │   └── api-documentation.md
│   ├── architecture/
│   │   └── system-architecture.md
│   ├── design-reference/              # Original HTML visual references
│   └── security/
│       └── security.md
├── server/
│   ├── config/
│   │   ├── db.ts                      # Mongoose connection lifecycle
│   │   ├── env.ts                     # Zod environment variable validation
│   │   ├── redis.ts                   # Redis / ioredis-mock initialization & health check
│   │   └── seedData.ts                # Demo team members & initial workspace seed templates
│   ├── controllers/
│   │   ├── analyticsController.ts
│   │   ├── authController.ts
│   │   ├── dashboardController.ts
│   │   ├── notificationController.ts
│   │   ├── projectController.ts
│   │   ├── searchController.ts
│   │   └── taskController.ts
│   ├── middleware/
│   │   ├── auth.ts                    # HttpOnly cookie + Bearer JWT verification & cookie helpers
│   │   ├── csrf.ts                    # Double-submit CSRF protection for cookie auth
│   │   ├── errorHandler.ts            # Centralized 404 & error formatting middleware
│   │   ├── rateLimit.ts               # Redis fixed-window rate limiter
│   │   └── validate.ts                # Zod request body validation middleware
│   ├── models/
│   │   ├── Activity.ts
│   │   ├── Project.ts
│   │   ├── Task.ts
│   │   └── User.ts
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── index.ts                   # /api/health, /api/auth, and workspace routes
│   │   └── workspaceRoutes.ts
│   ├── services/
│   │   ├── activityService.ts
│   │   ├── analyticsService.ts
│   │   ├── authService.ts
│   │   ├── cacheService.ts            # Redis cache-aside, sessions, rate limits, searches, watermarks
│   │   ├── dashboardService.ts
│   │   ├── notificationService.ts
│   │   ├── projectService.ts
│   │   ├── searchService.ts
│   │   ├── seedService.ts
│   │   ├── taskService.ts
│   │   └── userService.ts
│   ├── utils/
│   │   ├── AppError.ts
│   │   └── asyncHandler.ts
│   ├── validators/
│   │   ├── authValidators.ts
│   │   ├── projectValidators.ts
│   │   └── taskValidators.ts
│   └── index.ts                       # Backend entry point
├── src/
│   ├── app/
│   │   └── App.tsx                    # Root router, session restoration, global modals & state
│   ├── assets/                        # Static assets
│   ├── components/
│   │   └── ui/
│   │       ├── Avatar.tsx
│   │       └── StatusBadge.tsx
│   ├── features/
│   │   ├── analytics/
│   │   │   ├── AnalyticsPage.tsx
│   │   │   └── analyticsService.ts
│   │   ├── auth/
│   │   │   ├── AuthPage.tsx
│   │   │   ├── LandingPage.tsx
│   │   │   └── authService.ts
│   │   ├── calendar/
│   │   │   └── CalendarPage.tsx
│   │   ├── dashboard/
│   │   │   ├── DashboardPage.tsx
│   │   │   └── dashboardService.ts
│   │   ├── notifications/
│   │   │   ├── NotificationMenu.tsx
│   │   │   └── notificationsService.ts
│   │   ├── projects/
│   │   │   ├── NewProjectModal.tsx
│   │   │   ├── ProjectsPage.tsx
│   │   │   └── projectsService.ts
│   │   ├── search/
│   │   │   ├── CommandPalette.tsx
│   │   │   └── searchService.ts
│   │   ├── settings/
│   │   │   ├── SettingsPage.tsx
│   │   │   └── settingsService.ts
│   │   └── tasks/
│   │       ├── MyTasksPage.tsx
│   │       ├── NewTaskModal.tsx
│   │       ├── TaskDetailDrawer.tsx
│   │       └── tasksService.ts
│   ├── layouts/
│   │   └── WorkspaceShell.tsx
│   ├── lib/
│   │   ├── apiClient.ts               # Fetch wrapper with credentials, CSRF header, and ApiError
│   │   └── format.ts                  # Date and relative timestamp formatting helpers
│   ├── styles/
│   │   └── index.css                  # Tailwind v4 theme tokens and typography utilities
│   ├── types/
│   │   └── index.ts                   # Shared TypeScript interfaces
│   └── main.tsx                       # React root mount
├── .env.example
├── .gitignore
├── docker-compose.yml
├── index.html
├── package.json
├── README.md
├── tsconfig.json
└── vite.config.ts
```

---

## Prerequisites

- **Node.js** `>= 20` (tested on Node `v24.22.0`)
- **npm** `>= 10`
- **Docker & Docker Compose** (recommended for running MongoDB 7 and Redis 7 locally), or standalone local/cloud MongoDB and Redis instances.

---

## Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd taskhub
npm install
```

---

## Environment Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your environment settings:

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | No | `development` | Runtime mode: `development`, `production`, or `test`. |
| `PORT` | No | `3000` | HTTP port the Express server binds to. |
| `APP_URL` | No | `http://localhost:3000` | Allowed external origin for CORS with credentials. |
| `MONGODB_URI` | **Yes** | — | MongoDB connection URI (e.g. `mongodb://localhost:27017/taskhub`). Server fails fast on startup if missing or unreachable. |
| `REDIS_URL` | Prod: **Yes** / Dev: Optional | — | Redis connection URI (e.g. `redis://localhost:6379`). In development, omitting `REDIS_URL` runs `ioredis-mock` in memory; if `REDIS_URL` is set, connectivity is verified via `PING`. |
| `JWT_SECRET` | Prod: **Yes** / Dev: Recommended | Ephemeral random secret in dev | Signing key for JWT session cookies (minimum 16 characters in production). |
| `COOKIE_SECURE` | No | `true` in prod, `false` in dev | Set `COOKIE_SECURE=false` only when testing a production build locally over plain `http://localhost`. |

> Never commit `.env` files. `.gitignore` excludes `.env` and `.env.*` while preserving `.env.example`.

---

## MongoDB Setup

TaskHub requires a real MongoDB instance for persistence. There is no silent in-memory database fallback.

- **Via Docker Compose** (recommended): `docker compose up -d mongodb` starts MongoDB 7 on `localhost:27017` with persistent volume `taskhub_mongo_data`.
- **Via local MongoDB or MongoDB Atlas**: Set `MONGODB_URI` in `.env` to your connection string (for example `mongodb://localhost:27017/taskhub` or an Atlas `mongodb+srv://...` URI).

---

## Redis Setup

TaskHub uses Redis for active JWT session tracking, API response caching, rate limiting, recent Command Palette searches, and notification read watermarks.

- **Via Docker Compose** (recommended): `docker compose up -d redis` starts Redis 7 Alpine with AOF persistence (`--appendonly yes`) on `localhost:6379` using volume `taskhub_redis_data`.
- **Development without Redis**: If `REDIS_URL` is left empty in `NODE_ENV=development`, TaskHub explicitly starts `ioredis-mock` in memory and reports `"redis": "ioredis-mock"` on `/api/health`. In `NODE_ENV=production`, `REDIS_URL` is mandatory.

---

## Docker Compose Instructions

Start MongoDB and Redis containers in the background:

```bash
docker compose up -d mongodb redis
```

Check container health:

```bash
docker compose ps
```

Stop services **while preserving database and Redis volumes**:

```bash
docker compose stop
```

Or stop and remove containers without deleting named volumes:

```bash
docker compose down
```

> Avoid passing `-v` (`docker compose down -v`) unless you intend to permanently erase `taskhub_mongo_data` and `taskhub_redis_data`.

---

## Running Locally from a Fresh Clone

1. **Clone and install**:
   ```bash
   git clone <repository-url>
   cd taskhub
   npm install
   ```
2. **Start MongoDB and Redis**:
   ```bash
   docker compose up -d mongodb redis
   ```
3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   Ensure `MONGODB_URI=mongodb://localhost:27017/taskhub` and `REDIS_URL=redis://localhost:6379` are set, and replace `JWT_SECRET` with a random string.
4. **Start the development server** (Express API + Vite HMR middleware):
   ```bash
   npm run dev
   ```
5. **Open the app and verify health**:
   - App URL: `http://localhost:3000`
   - Health endpoint:
     ```bash
     curl http://localhost:3000/api/health
     ```
     Expected response (`200 OK`):
     ```json
     {
       "status": "ok",
       "database": "mongodb",
       "redis": "redis",
       "redisHealthy": true
     }
     ```
6. **Stop the development server**: Press `Ctrl+C` in the terminal.

---

## Building and Running in Production

Build both the Vite frontend bundle (`dist/`) and the esbuild Node server bundle (`dist-server/index.js`):

```bash
npm run build
```

Verify TypeScript types across frontend and backend:

```bash
npm run lint
```

Start the production server:

On Linux / macOS:

```bash
NODE_ENV=production npm run start
```

On Windows PowerShell:

```powershell
$env:NODE_ENV="production"; npm run start
```

> **Note:** In production (`NODE_ENV=production`), `MONGODB_URI`, `REDIS_URL`, and a non-placeholder `JWT_SECRET` (at least 16 characters) are required. If testing production mode locally over plain `http://localhost`, set `COOKIE_SECURE=false` in `.env` so browsers send the session cookie over HTTP.

Available `package.json` scripts:
- `npm run dev` — Run `server/index.ts` with `tsx` and Vite dev middleware.
- `npm run build:client` — Build production frontend assets into `dist/`.
- `npm run build:server` — Bundle production backend into `dist-server/index.js`.
- `npm run build` — Run `build:client` and `build:server`.
- `npm run start` — Start compiled production server (`node dist-server/index.js`).
- `npm run preview` — Preview built Vite frontend assets.
- `npm run lint` / `npm run typecheck` — Run `tsc --noEmit` across `src/` and `server/`.
- `npm run clean` — Remove `dist/` and `dist-server/`.

---

## API Documentation

All API routes are mounted under `/api`. See [docs/api/api-documentation.md](docs/api/api-documentation.md) for full request/response schemas, headers, and error formats.

Key endpoints:
- `GET /api/health` — MongoDB and Redis readiness check
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `POST /api/auth/logout`, `GET /api/auth/me`
- `PATCH /api/auth/profile`, `DELETE /api/auth/workspace`
- `GET /api/dashboard`
- `GET /api/tasks`, `POST /api/tasks`, `GET /api/tasks/:id`, `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id`, `POST /api/tasks/:id/comments`
- `GET /api/projects`, `POST /api/projects`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id`
- `GET /api/analytics`
- `GET /api/search`
- `GET /api/notifications`, `POST /api/notifications/read`

---

## Authentication & Security

- **HttpOnly JWT Cookie**: Login, registration, and demo login set a signed JWT in the `taskhub_session` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production). The JWT is never stored in `localStorage`, `sessionStorage`, or frontend JavaScript variables.
- **Session Revocation**: Each JWT carries a unique `jti` stored in Redis (`taskhub:session:<jti>`). Logging out revokes the `jti` in Redis and clears auth cookies.
- **CSRF Protection**: State-changing cookie-authenticated requests (`POST`, `PATCH`, `DELETE`) verify the `X-CSRF-Token` header against the `taskhub_csrf` cookie via timing-safe comparison.
- **Input Validation & Ownership Isolation**: Request bodies are validated with Zod (`server/validators/*`), and all project/task/activity queries filter by the authenticated user's `ownerId`.

See [docs/security/security.md](docs/security/security.md) for the full security specification.

---

## Database Models

Mongoose schemas live in `server/models/`:
- **User** (`server/models/User.ts`): `name`, `email` (unique), `passwordHash`, `role`, `avatar`, `dailyDigest`, `theme` (`light` | `dark`), timestamps.
- **Project** (`server/models/Project.ts`): `name`, `description`, `status` (`On track` | `In review` | `At risk`), `dueDate`, `memberIds`, `ownerId` (indexed), timestamps.
- **Task** (`server/models/Task.ts`): `code`, `title`, `description`, `projectId` (indexed), `status` (`To Do` | `In Progress` | `Completed`), `priority` (`High` | `Medium` | `Low` | `Overdue`), `dueDate`, `assigneeId`, `ownerId` (indexed), embedded `subtasks[]` and `comments[]`, `completedAt`, timestamps.
- **Activity** (`server/models/Activity.ts`): `ownerId` (indexed), `actorId`, `actorName`, `actorAvatar`, `message`, optional `taskId` and `projectId`, timestamps.

---

## Troubleshooting

- **Server exits with `Invalid environment configuration: MONGODB_URI is required`**:
  Ensure `.env` exists (`cp .env.example .env`) and `MONGODB_URI` is populated.
- **Server exits with `Failed to connect to MongoDB`**:
  Start MongoDB (`docker compose up -d mongodb redis`) or verify your `MONGODB_URI` host, port, and credentials.
- **Server exits with `Failed to connect to Redis at REDIS_URL`**:
  Start Redis (`docker compose up -d redis`), or in local development leave `REDIS_URL=` empty to use `ioredis-mock`.
- **Login succeeds but browser refreshes back to login when testing production build over `http://localhost`**:
  Set `COOKIE_SECURE=false` in `.env` when serving production builds over non-TLS `http://localhost`.
- **Port already in use (`EADDRINUSE`)**:
  Change `PORT` in `.env` (for example `PORT=3001`) or stop the conflicting process.

---

## Git Workflow & Contributing

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Make focused, well-typed changes and run verification before committing:
   ```bash
   npm run lint
   npm run build
   ```
3. Keep commits clear and atomic, and never commit `.env` or secret keys.
4. Open a pull request describing the change and test results.

---

## License

This project is private (`"private": true` in `package.json`). Update this section if you choose an open-source license such as MIT or Apache-2.0.
