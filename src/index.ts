import 'dotenv/config';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './db';
import { routes } from './routes';
import { FastifyProvider } from './server/fastify';
import { Server } from './server';

async function main(): Promise<void> {
  if (env.DATABASE_PROVIDER !== 'none') {
    await connectDatabase();
  }

  const server = new Server(new FastifyProvider({ port: env.PORT, routes }));
  await server.start();

  const shutdown = async (): Promise<void> => {
    await server.stop();
    if (env.DATABASE_PROVIDER !== 'none') {
      await disconnectDatabase();
    }
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

main().catch((err: unknown) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
