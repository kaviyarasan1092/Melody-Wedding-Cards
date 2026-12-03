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

// Hides the password so the URL is safe to print in logs.
function maskUri(uri: string): string {
  return uri.replace(/\/\/([^:@/]+):[^@]*@/, "//$1:****@");
}

function createClientPromise(): Promise<MongoClient> {
  const uri = resolveUri();
  const safeUri = maskUri(uri);
  console.log(`[MongoDB] NODE_ENV=${process.env.NODE_ENV} connecting to ${safeUri}`);

  const client = new MongoClient(uri);
  return client
    .connect()
    .then((connectedClient) => {
      console.log(`[MongoDB] connected to ${safeUri}`);
      return connectedClient;
    })
    .catch((error) => {
      console.error(`[MongoDB] connection error for ${safeUri}:`, error);
      // Clear the cache so the next request retries instead of reusing the failure.
      global._mongoClientPromise = undefined;
      throw error;
    });
}

// One shared client for the whole server process. It is stored on `global`
// so the startup hook (src/instrumentation.ts), every route, and dev
// hot-reloads all reuse the same connection pool instead of reconnecting.
function getClientPromise(): Promise<MongoClient> {
  return (global._mongoClientPromise ??= createClientPromise());
}

/** Opens the shared connection. Called once at server startup. */
export async function connectDb(): Promise<void> {
  await getClientPromise();
}

/** Returns the database from the already-open shared connection. */
export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db();
}
