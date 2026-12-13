import crypto from 'node:crypto';
import { z } from 'zod';

const PLACEHOLDER_JWT_SECRET = 'replace-with-a-random-32-character-secret';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CLIENT_URL: z.string().trim().optional(),
  APP_URL: z.string().trim().optional(),
  MONGODB_URI: z.string({ error: 'MONGODB_URI is required' }).trim().min(1, 'MONGODB_URI is required'),
  REDIS_URL: z.string().trim().optional(),
  JWT_SECRET: z.string().trim().optional(),
  COOKIE_SECURE: z.enum(['true', 'false']).optional(),
});

export interface AppConfig {
  nodeEnv: 'development' | 'production' | 'test';
  isProduction: boolean;
  port: number;
  clientUrl: string;
  appUrl?: string;
  mongodbUri: string;
  redisUrl?: string;
  jwtSecret: string;
  cookieSecure: boolean;
}

let cachedConfig: AppConfig | null = null;

export function loadEnv(): AppConfig {
  if (cachedConfig) return cachedConfig;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');
    throw new Error(
      `Invalid environment configuration:\n${issues}\n` +
        'Copy server/.env.example to server/.env and ensure MongoDB (e.g. "docker compose up -d") is configured.'
    );
  }

  const raw = parsed.data;
  const isProduction = raw.NODE_ENV === 'production';

  if (isProduction) {
    if (raw.MONGODB_URI === 'memory') {
      throw new Error('MONGODB_URI=memory is only allowed in development/test mode.');
    }
    if (!raw.REDIS_URL) {
      throw new Error('REDIS_URL is required in production mode.');
    }
    if (!raw.JWT_SECRET || raw.JWT_SECRET.length < 16 || raw.JWT_SECRET === PLACEHOLDER_JWT_SECRET) {
      throw new Error(
        'JWT_SECRET must be set to a strong secret (at least 16 characters) in production mode.'
      );
    }
  }

  let jwtSecret = raw.JWT_SECRET;
  if (!jwtSecret) {
    jwtSecret = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[Config] JWT_SECRET is not set; generated an ephemeral secret for this process. Set JWT_SECRET in server/.env to persist sessions across restarts.'
    );
  } else if (jwtSecret === PLACEHOLDER_JWT_SECRET) {
    console.warn(
      '[Config] JWT_SECRET is using the .env.example placeholder value. Replace it with a unique secret.'
    );
  }

  const cookieSecure =
    raw.COOKIE_SECURE !== undefined ? raw.COOKIE_SECURE === 'true' : isProduction;

  cachedConfig = {
    nodeEnv: raw.NODE_ENV,
    isProduction,
    port: raw.PORT,
    clientUrl: raw.CLIENT_URL || 'http://localhost:5173',
    appUrl: raw.APP_URL || undefined,
    mongodbUri: raw.MONGODB_URI,
    redisUrl: raw.REDIS_URL || undefined,
    jwtSecret,
    cookieSecure,
  };

  return cachedConfig;
}
