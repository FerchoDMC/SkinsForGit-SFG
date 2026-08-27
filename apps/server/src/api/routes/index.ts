import { FastifyPluginAsync } from 'fastify';
import { healthRoutes } from './health.js';
import { repositoryRoutes } from './repository.js';
import { DatabaseAdapter } from '../../adapters/database.adapter.js';

export const apiRoutes = (dbAdapter: DatabaseAdapter): FastifyPluginAsync => {
  return async (fastify) => {
    await fastify.register(healthRoutes);
    await fastify.register(repositoryRoutes(dbAdapter));
  };
};
