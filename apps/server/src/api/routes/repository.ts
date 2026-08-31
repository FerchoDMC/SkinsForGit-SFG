import { FastifyPluginAsync } from 'fastify';
import { GitService } from '../../services/git/git.service.js';
import { OpenRepoSchema, CommitsQuerySchema } from '@sfg/shared';

export const repositoryRoutes = (gitService: GitService): FastifyPluginAsync => {
  return async (fastify) => {
    // Open repository
    fastify.post('/repository/open', async (request, reply) => {
      const bodyResult = OpenRepoSchema.safeParse(request.body);
      if (!bodyResult.success) {
        return reply.status(400).send({
          error: 'Validation failed',
          details: bodyResult.error.errors
        });
      }

      const { path: targetPath } = bodyResult.data;
      const result = gitService.openRepository(targetPath);

      if (!result.success) {
        return reply.status(400).send({ error: result.error });
      }

      const summary = await gitService.getSummary();
      return { success: true, repository: summary };
    });

    // Get current repository summary
    fastify.get('/repository', async (_request) => {
      if (!gitService.getActiveRepositoryPath()) {
        return null;
      }
      try {
        return await gitService.getSummary();
      } catch {
        return null;
      }
    });

    // Get recent repositories
    fastify.get('/repository/recents', async () => {
      return gitService.getRecentRepositories();
    });

    // Get working tree status
    fastify.get('/repository/status', async (_request) => {
      if (!gitService.getActiveRepositoryPath()) {
        return null;
      }
      try {
        return await gitService.getWorkingTreeStatus();
      } catch {
        return null;
      }
    });

    // Get file tree
    fastify.get('/repository/files', async (_request) => {
      if (!gitService.getActiveRepositoryPath()) {
        return null;
      }
      try {
        return gitService.getFileTree();
      } catch {
        return null;
      }
    });

    // Get commits
    fastify.get('/commits', async (request) => {
      if (!gitService.getActiveRepositoryPath()) {
        return [];
      }
      try {
        const query = CommitsQuerySchema.parse(request.query);
        return await gitService.getCommits(query.limit, query.branch);
      } catch {
        return [];
      }
    });

    // Get commit detail
    fastify.get('/commits/:hash', async (request, reply) => {
      if (!gitService.getActiveRepositoryPath()) {
        return reply.status(404).send({ error: 'No repository open' });
      }
      try {
        const { hash } = request.params as { hash: string };
        const detail = await gitService.getCommitDetail(hash);
        if (!detail) {
          return reply.status(404).send({ error: 'Commit not found' });
        }
        return detail;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({ error: message });
      }
    });

    // Get branches
    fastify.get('/branches', async () => {
      if (!gitService.getActiveRepositoryPath()) {
        return [];
      }
      try {
        return await gitService.getBranches();
      } catch {
        return [];
      }
    });

    // Get tags
    fastify.get('/tags', async () => {
      if (!gitService.getActiveRepositoryPath()) {
        return [];
      }
      try {
        return await gitService.getTags();
      } catch {
        return [];
      }
    });
  };
};
