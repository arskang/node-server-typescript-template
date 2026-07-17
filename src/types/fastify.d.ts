import 'fastify';
import { AuthClaims } from './jwt';

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthClaims;
  }
}
