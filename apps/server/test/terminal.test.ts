import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildServer } from '../src/server.js';
import path from 'path';

describe('Scoped Terminal Engine & Endpoints', () => {
  let app: FastifyInstance;
  const currentRepoPath = path.resolve(process.cwd(), '../../');

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    app = await buildServer();
    await app.ready();

    // Open local repo
    await app.inject({
      method: 'POST',
      url: '/api/repository/open',
      payload: { path: currentRepoPath }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('executes whitelisted git status command successfully', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/terminal/exec',
      payload: { command: 'git status' }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.command).toBe('git status');
    expect(body.stdout).toBeDefined();
  });

  it('executes whitelisted git branch command successfully', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/terminal/exec',
      payload: { command: 'git branch' }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
  });

  it('rejects non-whitelisted dangerous system command', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/terminal/exec',
      payload: { command: 'rm -rf /' }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.error).toContain('security whitelist');
  });

  it('rejects forbidden command chaining operators', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/terminal/exec',
      payload: { command: 'git status && whoami' }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.error).toContain('forbidden operator');
  });
});
