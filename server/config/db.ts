import mongoose from 'mongoose';

let listenersRegistered = false;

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

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('[MongoDB] Connected via Mongoose');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Failed to connect to MongoDB (${message}). Ensure MongoDB is running (e.g. "docker compose up -d mongodb redis") and MONGODB_URI is valid.`
    );
  }
}

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function closeDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
