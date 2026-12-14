import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { closeDatabase, initDatabase } from './config/db.ts';
import { loadEnv, type AppConfig } from './config/env.ts';
import { closeRedis, initRedis } from './config/redis.ts';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.ts';
import { apiRouter } from './routes/index.ts';

export function createApp(config: AppConfig): Express {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (
          origin.startsWith('http://localhost:') ||
          origin.startsWith('http://127.0.0.1:') ||
          origin.endsWith('.run.app') ||
          origin === config.clientUrl ||
          (config.appUrl && origin === config.appUrl)
        ) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', apiRouter);

  const clientDistPath = path.resolve(import.meta.dirname, '..', '..', 'client', 'dist');
  const clientIndexHtml = path.join(clientDistPath, 'index.html');

  if (config.isProduction && fs.existsSync(clientIndexHtml)) {
    app.use(express.static(clientDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(clientIndexHtml);
    });
  } else if (!config.isProduction) {
    app.get('/', (_req, res) => {
      res.json({
        name: 'TaskHub API Server',
        status: 'running',
        clientUrl: config.clientUrl,
        healthUrl: '/api/health',
      });
    });
  } else {
    app.use(notFoundHandler);
  }

  app.use(errorHandler);
  return app;
}

async function startServer() {
  const config = loadEnv();
  await initDatabase(config.mongodbUri);
  await initRedis(config.redisUrl);

  const app = createApp(config);

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`[TaskHub API] Server running on http://localhost:${config.port} (${config.nodeEnv})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[TaskHub API] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await Promise.all([closeRedis(), closeDatabase()]);
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isEntrypoint) {
  startServer().catch((err) => {
    console.error('[TaskHub API] Failed to start server:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
