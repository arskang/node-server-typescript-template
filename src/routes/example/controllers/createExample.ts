import { RouteOptions } from 'fastify';
import { z } from 'zod';
import { verifyToken } from '../../../middlewares/auth';

const createExampleSchema = z.object({
  name: z.string().min(1),
});

export const createExampleRoute: RouteOptions = {
  method: 'POST',
  url: '',
  preHandler: verifyToken,
  handler: async (request, reply) => {
    // Thrown ZodErrors are caught by Fastify and routed to the global error handler.
    const body = createExampleSchema.parse(request.body);
    return reply.status(201).send({ id: 'generated-id', name: body.name });
  },
};
