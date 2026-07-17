import { FeatureRoutes } from '../types/route';
import { exampleRoutes } from './example';
import { healthRoutes } from './health';

export const routes: FeatureRoutes[] = [healthRoutes, exampleRoutes];
