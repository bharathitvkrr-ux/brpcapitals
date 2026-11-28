import "server-only";

import mongoose from "mongoose";

type MongooseConnectionCache = {
  connectionPromise: Promise<typeof mongoose> | null;
};

declare global {
  var mongoConnectionCache: MongooseConnectionCache | undefined;
}

const connectionCache =
  globalThis.mongoConnectionCache ??
  (globalThis.mongoConnectionCache = {
    connectionPromise: null,
  });

function getMongoConfiguration(): {
  uri: string;
  dbName: string;
} {
  const uri = process.env.MONGODB_URI?.trim();
  const dbName = process.env.MONGODB_DB_NAME?.trim();

  if (!uri) {
    throw new Error("MongoDB configuration error: MONGODB_URI is required.");
  }

  if (!dbName) {
    throw new Error(
      "MongoDB configuration error: MONGODB_DB_NAME is required.",
    );
  }

  if (!/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
    throw new Error(
      "MongoDB configuration error: MONGODB_URI must use mongodb:// or mongodb+srv://.",
    );
  }

  if (/[/\\."$\0]/.test(dbName)) {
    throw new Error(
      "MongoDB configuration error: MONGODB_DB_NAME contains invalid characters.",
    );
  }

  return { uri, dbName };
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  mongoose.set("bufferCommands", false);

  if (connectionCache.connectionPromise) {
    return connectionCache.connectionPromise;
  }

  const { uri, dbName } = getMongoConfiguration();

  const connectionPromise = mongoose.connect(uri, {
    dbName,
    bufferCommands: false,
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 30_000,
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
  });

  connectionCache.connectionPromise = connectionPromise;

  try {
    await connectionPromise;
    return mongoose;
  } catch {
    if (connectionCache.connectionPromise === connectionPromise) {
      connectionCache.connectionPromise = null;
    }

    throw new Error(
      "MongoDB connection failed. Check the server environment and Atlas configuration.",
    );
  }
}
