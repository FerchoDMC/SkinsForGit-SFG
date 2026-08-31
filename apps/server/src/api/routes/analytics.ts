import { FastifyPluginAsync } from 'fastify';
import { AnalyticsService } from '../../services/analytics/analytics.service.js';
import { GitService } from '../../services/git/git.service.js';

export const analyticsRoutes = (gitService: GitService): FastifyPluginAsync => {
  const analyticsService = new AnalyticsService();

  return async (fastify) => {
    // Activity Heatmap
    fastify.get('/analytics/activity', async (_request, reply) => {
      const activePath = gitService.getActiveRepositoryPath();
      if (!activePath) {
        return reply.status(400).send({ error: 'No repository is currently open' });
      }
      return await analyticsService.getActivityData(activePath);
    });

    // Language Distribution
    fastify.get('/analytics/languages', async (_request, reply) => {
      const activePath = gitService.getActiveRepositoryPath();
      if (!activePath) {
        return reply.status(400).send({ error: 'No repository is currently open' });
      }
      return analyticsService.getLanguageDistribution(activePath);
    });

    // Repository DX Health
    fastify.get('/analytics/health', async (_request, reply) => {
      const activePath = gitService.getActiveRepositoryPath();
      if (!activePath) {
        return reply.status(400).send({ error: 'No repository is currently open' });
      }
      return await analyticsService.getRepoHealthReport(activePath);
    });

    // Commit Branch Graph
    fastify.get('/analytics/graph', async (_request, reply) => {
      const activePath = gitService.getActiveRepositoryPath();
      if (!activePath) {
        return reply.status(400).send({ error: 'No repository is currently open' });
      }
      return await analyticsService.getCommitGraphData(activePath);
    });
  };
};
