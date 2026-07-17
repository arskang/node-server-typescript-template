import { describe, expect, it } from 'vitest';
import { routes } from '../src/routes';
import { buildApp } from '../src/server/fastify';

describe('GET /health', () => {
  it('returns ok', async () => {
    const app = buildApp(routes);
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok' });
  });
});
