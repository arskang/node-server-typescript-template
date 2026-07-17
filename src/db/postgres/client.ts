import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { env } from '../../config/env';

// Prisma 7 requires an explicit driver adapter — there's no more implicit
// connection via the schema's (now removed) datasource `url` field.
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

// Reuses a single client across hot-reloads in dev instead of opening a new one per import.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
