import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildServer } from '../src/server.js';
import path from 'path';

describe('Git & Repository Endpoints', () => {
  let app: FastifyInstance;
  const currentRepoPath = path.resolve(process.cwd(), '../../'); // Roots at monorepo root

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = await buildServer();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('fails to open an invalid repository path', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/repository/open',
      payload: { path: 'C:/invalid/non-existent-path-12345' }
    });

    expect(response.statusCode).toBe(400);
    const body = JSON.parse(response.body);
    expect(body.error).toBeDefined();
  });

  it('opens a valid repository successfully', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/repository/open',
      payload: { path: currentRepoPath }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.repository.name).toBe(path.basename(currentRepoPath));
  });

  it('retrieves working tree status', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/repository/status'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.currentBranch).toBeDefined();
    expect(Array.isArray(body.files)).toBe(true);
  });

  it('retrieves repository file tree', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/repository/files'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.name).toBeDefined();
    expect(body.type).toBe('directory');
  });

  it('retrieves commit history', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/commits?limit=5'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body)).toBe(true);
  });

  it('retrieves branches', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/branches'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body)).toBe(true);
  });

  it('retrieves recent repositories list', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/repository/recents'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
  });
});
