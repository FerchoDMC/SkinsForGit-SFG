import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildServer } from '../src/server.js';
import path from 'path';

describe('Readme Engine & Endpoints', () => {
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

  it('analyzes current repository and generates modular document', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/readme/analyze'
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.title).toBeDefined();
    expect(Array.isArray(body.blocks)).toBe(true);
    expect(body.blocks.length).toBeGreaterThan(0);
  });

  it('renders ReadmeDocument payload to Markdown string', async () => {
    const document = {
      title: 'Test Project',
      type: 'repository' as const,
      blocks: [
        {
          id: '1',
          type: 'header' as const,
          title: 'Header',
          enabled: true,
          content: { title: 'Test Project', tagline: 'Unit Test' }
        }
      ]
    };

    const response = await app.inject({
      method: 'POST',
      url: '/api/readme/render',
      payload: { document }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.markdown).toContain('# Test Project');
    expect(body.markdown).toContain('Unit Test');
  });
});
