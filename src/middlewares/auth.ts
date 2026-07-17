import { FastifyRequest } from 'fastify';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UnauthorizedError } from '../helpers/errors';
import { AuthClaims } from '../types/jwt';

// Must stay async: Fastify preHandler hooks wait on the returned promise to
// know the hook finished — a plain sync return here leaves the request hanging forever.
// eslint-disable-next-line @typescript-eslint/require-await
export async function verifyToken(request: FastifyRequest): Promise<void> {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or malformed Authorization header');
  }

  const token = authHeader.slice('Bearer '.length);

  try {
    request.user = jwt.verify(token, env.JWT_SECRET) as AuthClaims;
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
