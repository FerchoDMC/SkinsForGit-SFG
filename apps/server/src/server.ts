import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { config } from './config/index.js';
import { apiRoutes } from './api/routes/index.js';
import { DatabaseAdapter } from './adapters/database.adapter.js';

export async function buildServer(): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: config.nodeEnv === 'development'
  });

  const dbAdapter = new DatabaseAdapter();

  await fastify.register(cors, {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true
  });

  await fastify.register(apiRoutes(dbAdapter), { prefix: '/api' });

  fastify.addHook('onClose', async () => {
    dbAdapter.close();
  });

  return fastify;
}

async function start() {
  try {
    const server = await buildServer();
    await server.listen({
      port: config.port,
      host: config.host
    });
    console.log(`[SFG] Server running at http://${config.host}:${config.port}`);
  } catch (err) {
    console.error('[SFG] Error starting server:', err);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
  start();
} else if (process.env.NODE_ENV !== 'test') {
  start();
}
