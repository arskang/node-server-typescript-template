import cors from '@fastify/cors';
import Fastify, { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { AppError } from '../helpers/errors';
import { FeatureRoutes } from '../types/route';
import { ServerProvider } from './types';

export function buildApp(routes: FeatureRoutes[]): FastifyInstance {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
    },
  });

  app.register(cors, { origin: '*' });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid request', issues: error.issues },
      });
      return;
    }

    if (error instanceof AppError) {
      request.log.warn({ err: error }, error.message);
      reply.status(error.statusCode).send({ error: { code: error.code, message: error.message } });
      return;
    }

    request.log.error({ err: error }, 'Unhandled error');
    reply.status(500).send({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
  });

  for (const feature of routes) {
    for (const route of feature.routes) {
      app.route({ ...route, url: `${feature.prefix}${route.url}` });
    }
  }

  return app;
}

interface FastifyProviderOptions {
  port: number;
  routes: FeatureRoutes[];
}

export class FastifyProvider implements ServerProvider {
  private readonly app: FastifyInstance;
  private readonly port: number;

  constructor(options: FastifyProviderOptions) {
    this.app = buildApp(options.routes);
    this.port = options.port;
  }

  async start(): Promise<void> {
    const address = await this.app.listen({ port: this.port, host: '0.0.0.0' });
    this.app.log.info(`Server listening at ${address}`);
  }

  async stop(): Promise<void> {
    await this.app.close();
  }
}
