import { FastifyPluginAsync } from 'fastify';
import { GitService } from '../../services/git/git.service.js';
import { DatabaseAdapter } from '../../adapters/database.adapter.js';
import { OpenRepoSchema, CommitsQuerySchema } from '@sfg/shared';

export const repositoryRoutes = (dbAdapter: DatabaseAdapter): FastifyPluginAsync => {
  const gitService = new GitService(dbAdapter);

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
    fastify.get('/repository', async (_request, reply) => {
      try {
        const summary = await gitService.getSummary();
        return summary;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({ error: message });
      }
    });

    // Get recent repositories
    fastify.get('/repository/recents', async () => {
      return gitService.getRecentRepositories();
    });

    // Get working tree status
    fastify.get('/repository/status', async (_request, reply) => {
      try {
        return await gitService.getWorkingTreeStatus();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({ error: message });
      }
    });

    // Get file tree
    fastify.get('/repository/files', async (_request, reply) => {
      try {
        return gitService.getFileTree();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({ error: message });
      }
    });

    // Get commits
    fastify.get('/commits', async (request, reply) => {
      try {
        const query = CommitsQuerySchema.parse(request.query);
        return await gitService.getCommits(query.limit, query.branch);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({ error: message });
      }
    });

    // Get commit detail
    fastify.get('/commits/:hash', async (request, reply) => {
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
    fastify.get('/branches', async (_request, reply) => {
      try {
        return await gitService.getBranches();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({ error: message });
      }
    });

    // Get tags
    fastify.get('/tags', async (_request, reply) => {
      try {
        return await gitService.getTags();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return reply.status(400).send({ error: message });
      }
    });
  };
};
