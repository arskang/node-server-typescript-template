import { Db, MongoClient } from 'mongodb';
import { env } from '../../config/env';

let client: MongoClient | null = null;
let db: Db | null = null;

// Shared client reused across calls — the connection is opened once, not per request.
export async function getMongoDb(): Promise<Db> {
  if (db) {
    return db;
  }

  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set');
  }

  client = new MongoClient(env.MONGODB_URI);
  await client.connect();
  db = client.db();
  return db;
}

export async function closeMongoConnection(): Promise<void> {
  await client?.close();
  client = null;
  db = null;
}
