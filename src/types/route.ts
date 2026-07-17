import { RouteOptions } from 'fastify';

export interface FeatureRoutes {
  prefix: string;
  routes: RouteOptions[];
}
