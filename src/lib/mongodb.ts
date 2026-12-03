import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/melody-cards";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const client = new MongoClient(uri);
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

// Cache the client promise across hot-reloads in dev and across lambda
// invocations in prod, so we don't open a new connection per request.
const clientPromise: Promise<MongoClient> =
  global._mongoClientPromise ?? (global._mongoClientPromise = createClientPromise());

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db();
}
