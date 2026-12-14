# TaskHub Development & Operations Guide

---

## 1. Environment Configuration

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env`:

| Variable | Required | Secret | Description | Default / Example |
| :--- | :---: | :---: | :--- | :--- |
| `NODE_ENV` | Yes | No | `development`, `production`, or `test` | `development` |
| `PORT` | No | No | Express HTTP server port | `3000` |
| `CLIENT_URL` | No | No | Allowed frontend CORS origin | `http://localhost:5173` |
| `MONGODB_URI` | Yes | Yes* | MongoDB connection URI (`memory` allowed in dev/test only) | `mongodb://localhost:27017/taskhub` |
| `REDIS_URL` | Prod | Yes* | Redis connection URI (uses `ioredis-mock` if omitted in dev) | `redis://localhost:6379` |
| `JWT_SECRET` | Yes** | Yes | Secret for signing access & refresh JWTs (32+ random chars in prod) | `replace-with-a-random-32-character-secret` |
| `COOKIE_SECURE` | No | No | Override `Secure` cookie attribute (`false` for local plain-HTTP prod tests) | `false` (dev) / `true` (prod) |

\* May contain database credentials in hosted environments.
\*\* Required in production; startup rejects missing or placeholder `JWT_SECRET` values as well as `MONGODB_URI=memory` when `NODE_ENV=production`.

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env`:

| Variable | Required | Secret | Description | Example |
| :--- | :---: | :---: | :--- | :--- |
| `VITE_API_BASE_URL` | No | No | API origin for split-origin production deploys; leave empty locally to use Vite `/api` proxy | `""` |

---

## 2. Starting Infrastructure (MongoDB & Redis)

Start persistent containers via Docker Compose:

```bash
docker compose up -d
```

Verify health:

```bash
docker compose ps
```

If you do not have Docker available during local development, set `MONGODB_URI=memory` and leave `REDIS_URL` empty in `server/.env`. This starts `mongodb-memory-server` and `ioredis-mock` (data resets when the server stops).

---

## 3. Package Scripts

### `server/package.json`

- `npm run dev` — Run Express + TypeScript server with `tsx` on port `3000`
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run lint` — TypeScript check (`tsc --noEmit`)
- `npm test` — Execute API integration suite (`tsx --test tests/*.test.ts`)
- `npm run build` — Bundle server to `server/dist/index.js` with `esbuild`
- `npm start` — Run compiled production server (`node dist/index.js`)
- `npm run clean` — Remove `server/dist`

### `client/package.json`

- `npm run dev` — Start Vite dev server on port `5173`
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run lint` — TypeScript check (`tsc --noEmit`)
- `npm run build` — Build static bundle to `client/dist/`
- `npm run preview` — Preview built bundle on port `4173`

---

## 4. Production Deployment Notes

1. **Combined Host**: Place built `client/dist` alongside `server/` and start `server` with `NODE_ENV=production npm start`. Express automatically serves `client/dist` static files and SPA fallback routes while handling `/api/*`.
2. **Split Origins**: Host `client/dist` on a static CDN/host, set `VITE_API_BASE_URL=https://api.yourdomain.com` during `client` build, and set `CLIENT_URL=https://app.yourdomain.com` on `server` over HTTPS so `HttpOnly; Secure; SameSite=Lax` cookies work cleanly.
3. **Health Check**: Probe `GET /api/health` (`200` when MongoDB and Redis are connected; `503` if degraded).

---

## 5. Troubleshooting

- **`MongoServerSelectionError` on startup**: Ensure `docker compose up -d` is running or verify `MONGODB_URI` in `server/.env`.
- **`Redis` connection refused**: Start Redis via `docker compose up -d` or clear `REDIS_URL` in development to use `ioredis-mock`.
- **`401 SESSION_REVOKED` after restart**: If using `ioredis-mock` in development, Redis in-memory keys clear on server restart; sign in again or use persistent Redis via Docker.
- **`403 CSRF_INVALID`**: Ensure requests include cookies (`credentials: 'include'`) and do not use a mismatched origin/domain between `CLIENT_URL` and the browser URL.
