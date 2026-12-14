# TaskHub

A full-stack TypeScript task and project management application structured as an independent **client / server monorepo** on the MERN stack (MongoDB, Express, React, Node.js) with Redis caching, session management, and rate limiting.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Screenshots](#screenshots)
3. [Features](#features)
4. [Technology Stack](#technology-stack)
5. [Complete Folder Structure](#complete-folder-structure)
6. [Prerequisites](#prerequisites)
7. [Installation Instructions](#installation-instructions)
8. [Environment Variable Configuration](#environment-variable-configuration)
9. [MongoDB and Redis Startup](#mongodb-and-redis-startup)
10. [Frontend Startup](#frontend-startup)
11. [Backend Startup](#backend-startup)
12. [Development Workflow](#development-workflow)
13. [API Endpoints](#api-endpoints)
14. [Production Build](#production-build)
15. [Production Startup & Hosting Strategy](#production-startup--hosting-strategy)
16. [Security Notes](#security-notes)
17. [Troubleshooting](#troubleshooting)

---

## Project Overview

TaskHub is a focused project and task management workspace. It separates the React/Vite SPA (`client/`) and the Express/Mongoose/Redis REST API (`server/`) into two independent npm packages with separate `package.json`, `package-lock.json`, `tsconfig.json`, and `.env` configurations.

In development, the frontend runs on `http://localhost:5173` and forwards `/api/*` requests through Vite's development proxy to the Express API running on `http://localhost:3000`.

---

## Screenshots

All live application screenshots are organized by page inside `docs/screenshots/`:

| Page / View | Screenshots |
| :--- | :--- |
| Home / Landing | [Light](docs/screenshots/home/landing-light.png) · [Dark](docs/screenshots/home/landing-dark.png) |
| Authentication | [Sign In](docs/screenshots/auth/signin.png) · [Create Account](docs/screenshots/auth/signup.png) |
| Dashboard | [Light](docs/screenshots/dashboard/dashboard-light.png) · [Dark](docs/screenshots/dashboard/dashboard-dark.png) |
| Tasks & Modals | [List View](docs/screenshots/tasks/tasks-list.png) · [Kanban Board](docs/screenshots/tasks/tasks-board.png) · [Task Drawer](docs/screenshots/tasks/task-detail-drawer.png) · [New Task](docs/screenshots/tasks/new-task-modal.png) |
| Projects | [Projects Overview](docs/screenshots/projects/projects-overview.png) · [New Project](docs/screenshots/projects/new-project-modal.png) |
| Calendar | [Calendar View](docs/screenshots/calendar/calendar-view.png) |
| Analytics & Activity | [Analytics View](docs/screenshots/analytics/analytics-activity.png) |
| Settings | [Light](docs/screenshots/settings/settings-light.png) · [Dark](docs/screenshots/settings/settings-dark.png) |
| Command Palette (`⌘K`) | [Command Palette](docs/screenshots/command-palette/command-palette.png) |

---

## Features

- **Landing, Sign Up, Sign In & Demo Workspace**: Email/password registration and login plus one-click live demo login (`/api/auth/demo`).
- **Persistent Sessions**: `HttpOnly` cookie-based JWT sessions validated against Redis and restored on refresh via `GET /api/auth/me`.
- **Dashboard**: KPI cards, sprint progress ring, today's focus tasks, active project progress, and recent activity feed.
- **My Tasks (List & Kanban Board)**: Toggle between structured table view and drag-and-drop Kanban columns (`To Do`, `In Progress`, `Completed`).
- **Task Detail Drawer**: Inline editing of title, description, assignee, priority, due date, subtasks, and threaded comments.
- **Projects Overview**: Project status tracking (`On track`, `In review`, `At risk`), completion rings, and member avatars.
- **Calendar View**: Monthly deadline grid for tasks and projects with quick-create on any date.
- **Analytics & Activity**: 7-day velocity chart, cycle time metrics, and activity log.
- **Command Palette (`⌘K` / `Ctrl+K`)**: Global search across tasks and projects, quick actions (`Shift+C`), view jumping, and Redis-persisted recent searches.
- **Notifications & Settings**: Activity notification menu with Redis read watermarks, profile management, light/dark themes, and workspace data reset.

---

## Technology Stack

- **Frontend (`client/`)**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Backend (`server/`)**: Node.js, Express 4, TypeScript (`tsx` in development, `esbuild` bundle in production), Zod, Helmet, CORS, `cookie-parser`
- **Database**: MongoDB 7 with Mongoose 9
- **Cache & Session Store**: Redis 7 (`ioredis`, with `ioredis-mock` option when `REDIS_URL` is unset in development)
- **Auth & Security**: `jsonwebtoken` in `HttpOnly` cookies, double-submit CSRF tokens, `bcryptjs`

---

## Complete Folder Structure

```text
taskhub/
├── client/                              # Independent React + Vite frontend
│   ├── src/
│   │   ├── app/
│   │   │   └── App.tsx
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── ui/
│   │   │       ├── Avatar.tsx
│   │   │       └── StatusBadge.tsx
│   │   ├── features/
│   │   │   ├── analytics/
│   │   │   │   ├── AnalyticsPage.tsx
│   │   │   │   └── analyticsService.ts
│   │   │   ├── auth/
│   │   │   │   ├── AuthPage.tsx
│   │   │   │   ├── LandingPage.tsx
│   │   │   │   └── authService.ts
│   │   │   ├── calendar/
│   │   │   │   └── CalendarPage.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   └── dashboardService.ts
│   │   │   ├── notifications/
│   │   │   │   ├── NotificationMenu.tsx
│   │   │   │   └── notificationsService.ts
│   │   │   ├── projects/
│   │   │   │   ├── NewProjectModal.tsx
│   │   │   │   ├── ProjectsPage.tsx
│   │   │   │   └── projectsService.ts
│   │   │   ├── search/
│   │   │   │   ├── CommandPalette.tsx
│   │   │   │   └── searchService.ts
│   │   │   ├── settings/
│   │   │   │   ├── SettingsPage.tsx
│   │   │   │   └── settingsService.ts
│   │   │   └── tasks/
│   │   │       ├── MyTasksPage.tsx
│   │   │       ├── NewTaskModal.tsx
│   │   │       ├── TaskDetailDrawer.tsx
│   │   │       └── tasksService.ts
│   │   ├── layouts/
│   │   │   └── WorkspaceShell.tsx
│   │   ├── lib/
│   │   │   ├── apiClient.ts
│   │   │   └── format.ts
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── server/                              # Independent Node.js + Express backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts
│   │   │   ├── env.ts
│   │   │   ├── redis.ts
│   │   │   └── seedData.ts
│   │   ├── controllers/
│   │   │   ├── analyticsController.ts
│   │   │   ├── authController.ts
│   │   │   ├── dashboardController.ts
│   │   │   ├── notificationController.ts
│   │   │   ├── projectController.ts
│   │   │   ├── searchController.ts
│   │   │   └── taskController.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   ├── csrf.ts
│   │   │   ├── errorHandler.ts
│   │   │   ├── rateLimit.ts
│   │   │   └── validate.ts
│   │   ├── models/
│   │   │   ├── Activity.ts
│   │   │   ├── Project.ts
│   │   │   ├── Task.ts
│   │   │   └── User.ts
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── index.ts
│   │   │   └── workspaceRoutes.ts
│   │   ├── services/
│   │   │   ├── activityService.ts
│   │   │   ├── analyticsService.ts
│   │   │   ├── authService.ts
│   │   │   ├── cacheService.ts
│   │   │   ├── dashboardService.ts
│   │   │   ├── notificationService.ts
│   │   │   ├── projectService.ts
│   │   │   ├── searchService.ts
│   │   │   ├── seedService.ts
│   │   │   ├── taskService.ts
│   │   │   └── userService.ts
│   │   ├── utils/
│   │   │   ├── AppError.ts
│   │   │   └── asyncHandler.ts
│   │   ├── validators/
│   │   │   ├── authValidators.ts
│   │   │   ├── projectValidators.ts
│   │   │   └── taskValidators.ts
│   │   └── index.ts
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
│
├── docs/
│   ├── api/
│   │   └── api-documentation.md
│   ├── architecture/
│   │   └── system-architecture.md
│   ├── design-reference/
│   ├── screenshots/
│   │   ├── analytics/
│   │   ├── auth/
│   │   ├── calendar/
│   │   ├── command-palette/
│   │   ├── dashboard/
│   │   ├── home/
│   │   ├── projects/
│   │   ├── settings/
│   │   └── tasks/
│   └── security/
│       └── security.md
│
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

For **WSL Ubuntu / Linux**:

- **Node.js** `>= 20` and **npm** `>= 10`
- **Docker** and **Docker Compose v2** (`docker compose`) for MongoDB 7 and Redis 7 (or standalone local/Atlas MongoDB & Redis instances)

---

## Installation Instructions

Clone the repository and install dependencies **separately** in `client/` and `server/`:

```bash
git clone <repository-url>
cd taskhub

# Install frontend dependencies
cd client
npm install

# Install backend dependencies
cd ../server
npm install
```

---

## Environment Variable Configuration

Create `.env` files from each template:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

### Frontend (`client/.env`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | *(empty)* | Leave empty in local development so `/api` goes through the Vite proxy to `http://localhost:3000`. Set to the backend origin (e.g. `https://api.example.com`) only when deploying frontend and backend on separate origins. |

### Backend (`server/.env`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test`. |
| `PORT` | No | `3000` | Port Express listens on. |
| `CLIENT_URL` | No | `http://localhost:5173` | Frontend origin allowed by CORS (`credentials: true`). |
| `MONGODB_URI` | **Yes** | — | MongoDB connection string (e.g. `mongodb://localhost:27017/taskhub`). In development only, `MONGODB_URI=memory` starts an ephemeral `mongodb-memory-server`. |
| `REDIS_URL` | Prod: **Yes** / Dev: Optional | — | Redis connection string (e.g. `redis://localhost:6379`). When unset in development, `ioredis-mock` runs in memory. |
| `JWT_SECRET` | Prod: **Yes** / Dev: Recommended | Ephemeral secret in dev | JWT signing secret (minimum 16 chars in production). |
| `COOKIE_SECURE` | No | `true` in prod, `false` in dev | Override cookie `Secure` flag (`false` only when testing production builds locally over plain `http://localhost`). |

---

## MongoDB and Redis Startup

Start MongoDB and Redis from the repository root using Docker Compose:

```bash
docker compose up -d
```

Verify both containers are running and healthy:

```bash
docker compose ps
```

Stop containers without deleting named volumes (`taskhub_mongo_data`, `taskhub_redis_data`):

```bash
docker compose stop
```

---

## Frontend Startup

In **Terminal 1**, start the Vite React development server:

```bash
cd client
npm run dev
```

- Runs on: **http://localhost:5173**
- Automatically proxies `/api/*` requests to `http://localhost:3000`.

---

## Backend Startup

In **Terminal 2**, start the Express API server:

```bash
cd server
npm run dev
```

- Runs on: **http://localhost:3000**
- API base URL: **http://localhost:3000/api**
- Verify health check:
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

---

## Development Workflow

Frontend and backend run in **two separate terminals**:

1. **Databases**: `docker compose up -d` (from the repo root)
2. **Terminal 1 (Backend)**: `cd server && npm run dev` (`http://localhost:3000`)
3. **Terminal 2 (Frontend)**: `cd client && npm run dev` (`http://localhost:5173`)
4. Open `http://localhost:5173` in your browser. Vite HMR reloads React changes immediately, and API calls to `/api/*` are proxied to port `3000` with cookies preserved.

Run TypeScript typechecks in each package:

```bash
cd client && npm run lint
cd server && npm run lint
```

---

## API Endpoints

Full request/response documentation is available in [docs/api/api-documentation.md](docs/api/api-documentation.md).

- `GET /api/health` — Database & Redis connectivity status
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `POST /api/auth/logout`, `GET /api/auth/me`
- `PATCH /api/auth/profile`, `DELETE /api/auth/workspace`
- `GET /api/dashboard`
- `GET /api/tasks`, `POST /api/tasks`, `GET /api/tasks/:id`, `PATCH /api/tasks/:id`, `DELETE /api/tasks/:id`, `POST /api/tasks/:id/comments`
- `GET /api/projects`, `POST /api/projects`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id`
- `GET /api/analytics`
- `GET /api/search`
- `GET /api/notifications`, `POST /api/notifications/read`

---

## Production Build

Build each application independently:

```bash
# Build frontend into client/dist/
cd client
npm run build

# Build backend into server/dist/index.js
cd ../server
npm run build
```

---

## Production Startup & Hosting Strategy

The backend has **no dependency on Vite** in production (`server/package.json` does not include `vite`). Two deployment topologies are supported:

### Option A: Combined Deployment (Express serves `client/dist/`)

When `client/dist/index.html` is present alongside `server/`, `server/dist/index.js` automatically serves the compiled static frontend and SPA fallback alongside `/api/*` on `PORT`:

```bash
# Ensure client/dist and server/dist are built, and server/.env has NODE_ENV=production
cd server
NODE_ENV=production npm start
```

### Option B: Separate Deployment (Static Frontend + Standalone API Server)

1. Deploy `client/dist/` to any static host or run `cd client && npm run preview`, configuring `VITE_API_BASE_URL` at build time to the backend URL (e.g. `https://api.example.com`).
2. Deploy `server/` independently with `CLIENT_URL` set to the frontend origin and run:
   ```bash
   cd server
   NODE_ENV=production npm start
   ```

> **Local HTTP production check:** If testing production mode locally over plain `http://localhost`, set `COOKIE_SECURE=false` in `server/.env` so cookies are accepted over HTTP.

---

## Security Notes

- Session JWTs are stored exclusively in `HttpOnly`, `SameSite=Lax` cookies (`taskhub_session`), never in `localStorage`, `sessionStorage`, or frontend JS variables.
- Every JWT carries a `jti` stored in Redis (`taskhub:session:<jti>`); `POST /api/auth/logout` revokes the session in Redis and clears cookies.
- Mutating cookie-authenticated requests validate `X-CSRF-Token` against the `taskhub_csrf` cookie using `crypto.timingSafeEqual`.
- Passwords are hashed with `bcryptjs` and all payloads are validated with Zod (`server/src/validators/`).
- See [docs/security/security.md](docs/security/security.md) and [docs/architecture/system-architecture.md](docs/architecture/system-architecture.md) for full details.

---

## Troubleshooting

- **Backend exits with `MONGODB_URI is required` or `Failed to connect to MongoDB`**:
  Start Docker containers (`docker compose up -d`) and verify `server/.env` has `MONGODB_URI=mongodb://localhost:27017/taskhub` (or `MONGODB_URI=memory` for ephemeral local dev).
- **Backend exits with `Failed to connect to Redis at REDIS_URL`**:
  Verify Redis is running (`docker compose ps`), or clear `REDIS_URL=` in `server/.env` during development to use `ioredis-mock`.
- **Frontend `/api/*` requests fail with `ECONNREFUSED` in Vite**:
  Ensure the backend is running in a second terminal on port `3000` (`cd server && npm run dev`).
- **Cookies not persisting in production check on `http://localhost`**:
  Set `COOKIE_SECURE=false` in `server/.env` when testing without HTTPS.
