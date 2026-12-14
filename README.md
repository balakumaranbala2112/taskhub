# TaskHub

TaskHub is a full-stack task and project management SaaS application built on TypeScript, React, Express, MongoDB, and Redis as an independent two-package monorepo (`client/` and `server/`).

---

## Key Features

- **Workspace Authentication & Session Security**: Email/password registration and login, short-lived `HttpOnly` access tokens (`15m`), rotating `HttpOnly` refresh tokens (`7d`) with reuse detection, double-submit CSRF protection, and password updates.
- **Clean New-User Workspaces & Isolated Demo Mode**: Newly registered users start with an empty workspace and zero fake data. A dedicated demo workspace (`POST /api/auth/demo`) remains isolated and idempotent.
- **Dashboard & Analytics**: Real database-computed KPIs (sprint progress, weekly completions, due dates, cycle time, and 7-day completion velocity) with authentic empty states.
- **Tasks (List & Kanban Board)**: Inline status changes, drag-and-drop Kanban columns (`To Do`, `In Progress`, `Completed`), search, status/priority/project filters, sorting, subtasks, and threaded comments.
- **Projects**: Project creation, editing, deletion with cascade cleanup, status tracking (`On track`, `In review`, `At risk`), progress bars, and workspace member assignments.
- **Calendar, Command Palette (`⌘K` / `Ctrl+K`), Notifications & Settings**: Monthly deadline grid, Redis-backed recent searches, activity notifications, profile & password management, and light/dark themes.

---

## Screenshots

Application screenshots are stored under [`docs/screenshots/`](docs/screenshots/):

- **Landing**: [`docs/screenshots/home/landing-light.png`](docs/screenshots/home/landing-light.png) · [`docs/screenshots/home/landing-dark.png`](docs/screenshots/home/landing-dark.png)
- **Authentication**: [`docs/screenshots/auth/signin.png`](docs/screenshots/auth/signin.png) · [`docs/screenshots/auth/signup.png`](docs/screenshots/auth/signup.png)
- **Dashboard**: [`docs/screenshots/dashboard/dashboard-light.png`](docs/screenshots/dashboard/dashboard-light.png) · [`docs/screenshots/dashboard/dashboard-dark.png`](docs/screenshots/dashboard/dashboard-dark.png)
- **Tasks**: [`docs/screenshots/tasks/tasks-list.png`](docs/screenshots/tasks/tasks-list.png) · [`docs/screenshots/tasks/tasks-board.png`](docs/screenshots/tasks/tasks-board.png) · [`docs/screenshots/tasks/task-detail-drawer.png`](docs/screenshots/tasks/task-detail-drawer.png) · [`docs/screenshots/tasks/new-task-modal.png`](docs/screenshots/tasks/new-task-modal.png)
- **Projects**: [`docs/screenshots/projects/projects-overview.png`](docs/screenshots/projects/projects-overview.png) · [`docs/screenshots/projects/new-project-modal.png`](docs/screenshots/projects/new-project-modal.png)
- **Calendar, Analytics & Command Palette**: [`docs/screenshots/calendar/calendar-view.png`](docs/screenshots/calendar/calendar-view.png) · [`docs/screenshots/analytics/analytics-activity.png`](docs/screenshots/analytics/analytics-activity.png) · [`docs/screenshots/command-palette/command-palette.png`](docs/screenshots/command-palette/command-palette.png)
- **Settings**: [`docs/screenshots/settings/settings-light.png`](docs/screenshots/settings/settings-light.png) · [`docs/screenshots/settings/settings-dark.png`](docs/screenshots/settings/settings-dark.png)

---

## Technology Stack

- **Frontend (`client/`)**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **Backend (`server/`)**: Node.js, Express 4, TypeScript (`tsx` in dev, `esbuild` bundle in production), Zod, Helmet, CORS, `cookie-parser`, `bcryptjs`, `jsonwebtoken`
- **Database & Cache**: MongoDB 7 (Mongoose 9), Redis 7 (`ioredis` in production, optional `ioredis-mock` in development)

---

## Architecture Overview

```text
taskhub/
├── client/                  # React + Vite frontend (port 5173)
│   ├── src/
│   │   ├── app/             # Root application & routing
│   │   ├── components/ui/   # Design system primitives (Button, Modal, EmptyState, Toast, etc.)
│   │   ├── features/        # Domain views (auth, dashboard, tasks, projects, calendar, analytics, search, notifications, settings)
│   │   ├── layouts/         # WorkspaceShell navigation & responsive chrome
│   │   ├── lib/             # apiClient (auto-refresh & CSRF), date formatting utilities
│   │   ├── styles/          # Tailwind CSS v4 design tokens
│   │   └── types/           # Shared frontend types
│   └── .env.example
├── server/                  # Express + Mongoose + Redis API (port 3000)
│   ├── src/
│   │   ├── config/          # Environment validation, MongoDB, Redis, demo seed constants
│   │   ├── controllers/     # HTTP handlers
│   │   ├── middleware/      # Auth, CSRF, rate limiting, validation, error handler
│   │   ├── models/          # User, Workspace, Project, Task, Activity, RefreshToken
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic, caching, aggregation
│   │   ├── utils/           # AppError, asyncHandler
│   │   └── validators/      # Zod request schemas
│   ├── tests/               # Node test runner API integration tests
│   └── .env.example
├── docs/                    # Architecture, API, audit, development, testing, and screenshots
└── docker-compose.yml       # MongoDB 7 & Redis 7 services with persistent named volumes
```

Detailed documentation:
- [Project Audit](docs/PROJECT_AUDIT.md)
- [System & Security Architecture](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API.md)
- [Development & Operations Guide](docs/DEVELOPMENT.md)
- [Testing Guide](docs/TESTING.md)

---

## Prerequisites

- **Node.js** 20+ and **npm** 10+
- **Docker & Docker Compose** (recommended for persistent MongoDB 7 and Redis 7), or local MongoDB + Redis instances

---

## Installation & Environment Configuration

1. Install dependencies independently in each package:

```bash
cd server && npm install
cd ../client && npm install
```

2. Create environment files from the templates:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Set a strong secret in `server/.env` (`JWT_SECRET`). Required variables in `server/.env`:
   - `NODE_ENV` (`development` | `production` | `test`)
   - `PORT` (default `3000`)
   - `CLIENT_URL` (default `http://localhost:5173`)
   - `MONGODB_URI` (e.g. `mongodb://localhost:27017/taskhub`; `memory` is allowed only in dev/test)
   - `REDIS_URL` (e.g. `redis://localhost:6379`; optional in development)
   - `JWT_SECRET` (required in production; 32+ random characters)

---

## Docker Setup

Start MongoDB and Redis with persistent named volumes:

```bash
docker compose up -d
```

Stop services while preserving database volumes:

```bash
docker compose down
```

---

## Local Development

Run the backend and frontend in separate terminals:

**Terminal 1 — Backend API (`http://localhost:3000`)**

```bash
cd server
npm run dev
```

Verify API health:

```bash
curl http://localhost:3000/api/health
```

**Terminal 2 — Frontend SPA (`http://localhost:5173`)**

```bash
cd client
npm run dev
```

Vite proxies `/api/*` requests to `http://localhost:3000` with cookies enabled.

---

## API Documentation

Full endpoint specifications, authentication cookies, CSRF headers, validation errors, and response contracts are documented in [docs/API.md](docs/API.md).

---

## Testing

Run backend typechecks, lint, and integration tests:

```bash
cd server
npm run typecheck
npm run lint
npm test
```

Run frontend typechecks and lint:

```bash
cd client
npm run typecheck
npm run lint
```

See [docs/TESTING.md](docs/TESTING.md) for automated integration coverage and manual browser workflow checks.

---

## Production Build

Build both packages independently:

```bash
cd server && npm run build
cd ../client && npm run build
```

Run the compiled backend server:

```bash
cd server
NODE_ENV=production npm start
```

Serve `client/dist/` behind a reverse proxy or static host, or deploy alongside `server/` (Express serves `../client/dist` automatically in production if present). See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for cookie and `VITE_API_BASE_URL` details.
