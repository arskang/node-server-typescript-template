import { RouteOptions } from 'fastify';
import { FeatureRoutes } from '../../types/route';

const healthRoute: RouteOptions = {
  method: 'GET',
  url: '/health',
  handler: () => ({ status: 'ok' }),
};

const versionRoute: RouteOptions = {
  method: 'GET',
  url: '/version',
  handler: () => ({ version: process.env.npm_package_version ?? '0.0.0' }),
};

export const healthRoutes: FeatureRoutes = { prefix: '', routes: [healthRoute, versionRoute] };
