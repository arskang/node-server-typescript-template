import { RouteOptions } from 'fastify';
import { NotFoundError } from '../../../helpers/errors';

export const getExampleRoute: RouteOptions = {
  method: 'GET',
  url: '/:id',
  handler: (request) => {
    const { id } = request.params as { id: string };

    if (id === 'missing') {
      throw new NotFoundError(`Example ${id} not found`);
    }

    return { id, name: 'Example item' };
  },
};
