import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildServer } from '../src/server.js';
import path from 'path';

describe('Analytics Endpoints', () => {
  let app: FastifyInstance;
  const currentRepoPath = path.resolve(process.cwd(), '../../');

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = await buildServer();
    await app.ready();

    // Open local repository first
    await app.inject({
      method: 'POST',
      url: '/api/repository/open',
      payload: { path: currentRepoPath }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('retrieves activity heatmap data', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/analytics/activity'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(90);
  });

  it('retrieves language distribution', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/analytics/languages'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body)).toBe(true);
  });

  it('retrieves repository health report', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/analytics/health'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.overallScore).toBeDefined();
    expect(Array.isArray(body.metrics)).toBe(true);
  });

  it('retrieves commit graph data', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/analytics/graph'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body.nodes)).toBe(true);
    expect(Array.isArray(body.links)).toBe(true);
  });
});
