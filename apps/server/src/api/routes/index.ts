import { FastifyPluginAsync } from 'fastify';
import { healthRoutes } from './health.js';
import { repositoryRoutes } from './repository.js';
import { analyticsRoutes } from './analytics.js';
import { themeRoutes } from './themes.js';
import { readmeRoutes } from './readme.js';
import { terminalRoutes } from './terminal.js';
import { githubRoutes } from './github.js';
import { DatabaseAdapter } from '../../adapters/database.adapter.js';
import { GitService } from '../../services/git/git.service.js';

export const apiRoutes = (dbAdapter: DatabaseAdapter): FastifyPluginAsync => {
  const gitService = new GitService(dbAdapter);

  return async (fastify) => {
    await fastify.register(healthRoutes);
    await fastify.register(repositoryRoutes(gitService));
    await fastify.register(analyticsRoutes(gitService));
    await fastify.register(themeRoutes(dbAdapter));
    await fastify.register(readmeRoutes(gitService));
    await fastify.register(terminalRoutes(gitService));
    await fastify.register(githubRoutes);
  };
};
