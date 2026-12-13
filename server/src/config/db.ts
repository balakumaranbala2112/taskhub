import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';

export type DatabaseMode = 'mongodb' | 'mongodb-memory-server' | 'disconnected';

let listenersRegistered = false;
let memoryServer: MongoMemoryServer | null = null;
let databaseMode: DatabaseMode = 'disconnected';

function registerConnectionListeners(): void {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Connection error:', err instanceof Error ? err.message : err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected from MongoDB');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[MongoDB] Reconnected to MongoDB');
  });
}

export async function initDatabase(mongoUri: string): Promise<void> {
  registerConnectionListeners();

  if (mongoUri === 'memory') {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Ephemeral mongodb-memory-server is not permitted in production.');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || '7.0.14' },
    });
    const uri = memoryServer.getUri();
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    databaseMode = 'mongodb-memory-server';
    console.warn(
      '[MongoDB] Running ephemeral mongodb-memory-server (development only — data is not persisted across restarts)'
    );
    return;
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    databaseMode = 'mongodb';
    console.log('[MongoDB] Connected via Mongoose');
  } catch (err) {
    databaseMode = 'disconnected';
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Failed to connect to MongoDB (${message}). Ensure MongoDB is running (e.g. "docker compose up -d mongodb redis") and MONGODB_URI is valid.`
    );
  }
}

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseMode(): DatabaseMode {
  return isMongoConnected() ? databaseMode : 'disconnected';
}

export async function closeDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  databaseMode = 'disconnected';
}
