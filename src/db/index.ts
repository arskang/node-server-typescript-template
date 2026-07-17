import { env } from '../config/env';

/**
 * Connects the database selected via DATABASE_PROVIDER.
 * If you only ever use one provider, delete the other's folder under src/db/,
 * its dependency, and this indirection — import its client directly instead.
 */
export async function connectDatabase(): Promise<void> {
  if (env.DATABASE_PROVIDER === 'postgres') {
    const { prisma } = await import('./postgres/client.js');
    await prisma.$connect();
    return;
  }

  if (env.DATABASE_PROVIDER === 'mongodb') {
    const { getMongoDb } = await import('./mongodb/client.js');
    await getMongoDb();
    return;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (env.DATABASE_PROVIDER === 'postgres') {
    const { prisma } = await import('./postgres/client.js');
    await prisma.$disconnect();
    return;
  }

  if (env.DATABASE_PROVIDER === 'mongodb') {
    const { closeMongoConnection } = await import('./mongodb/client.js');
    await closeMongoConnection();
    return;
  }
}
