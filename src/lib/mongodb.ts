import { MongoClient, type Db } from "mongodb";

// MONGODB_URI comes from .env.development (next dev) or .env.production
// (next build / next start), or from the host's environment variables.
const DEV_FALLBACK_URI = "mongodb://localhost:27017/melody-cards";

function resolveUri(): string {
  const uri = process.env.MONGODB_URI;
  if (uri) return uri;
  if (process.env.NODE_ENV === "production") {
    throw new Error("MONGODB_URI is not set for production");
  }
  return DEV_FALLBACK_URI;
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const client = new MongoClient(resolveUri());
  return client
    .connect()
    .then((connectedClient) => {
      console.log("MongoDB connected");
      return connectedClient;
    })
    .catch((error) => {
      console.error("MongoDB connection error:", error);
      throw error;
    });
}

// Created on first use (not at import) so `next build` doesn't need a DB.
// Cached across hot-reloads in dev and across invocations in prod, so we
// don't open a new connection per request.
function getClientPromise(): Promise<MongoClient> {
  return (global._mongoClientPromise ??= createClientPromise());
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db();
}
