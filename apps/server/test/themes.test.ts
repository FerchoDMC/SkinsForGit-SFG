import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildServer } from '../src/server.js';

describe('Theme Engine & Theme Endpoints', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = await buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('retrieves all built-in themes', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/themes'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.default).toBeDefined();
    expect(body.jarvis).toBeDefined();
    expect(body.cyberpunk).toBeDefined();
    expect(body.matrix).toBeDefined();
    expect(body.minimal).toBeDefined();
  });

  it('sets active theme preference to jarvis', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/themes/active',
      payload: { key: 'jarvis' }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.theme.name).toBe('JARVIS');
  });

  it('retrieves active theme preference', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/themes/active'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.key).toBe('jarvis');
  });
});
