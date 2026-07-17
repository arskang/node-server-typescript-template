import { FeatureRoutes } from '../../types/route';
import { createExampleRoute } from './controllers/createExample';
import { getExampleRoute } from './controllers/getExample';

export const exampleRoutes: FeatureRoutes = {
  prefix: '/examples',
  routes: [getExampleRoute, createExampleRoute],
};
