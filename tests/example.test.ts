import { describe, expect, it } from 'vitest';
import { routes } from '../src/routes';
import { buildApp } from '../src/server/fastify';

describe('GET /examples/:id', () => {
  it('returns the example', async () => {
    const app = buildApp(routes);
    const response = await app.inject({ method: 'GET', url: '/examples/1' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ id: '1', name: 'Example item' });
  });

  it('returns 404 through the global error handler', async () => {
    const app = buildApp(routes);
    const response = await app.inject({ method: 'GET', url: '/examples/missing' });

    expect(response.statusCode).toBe(404);
    const body = response.json<{ error: { code: string } }>();
    expect(body.error.code).toBe('NOT_FOUND');
  });
});

describe('POST /examples', () => {
  it('rejects unauthenticated requests', async () => {
    const app = buildApp(routes);
    const response = await app.inject({ method: 'POST', url: '/examples', payload: { name: 'test' } });

    expect(response.statusCode).toBe(401);
  });
});
