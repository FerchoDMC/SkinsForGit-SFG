import { FastifyPluginAsync } from 'fastify';
import { ProfileAnalyzerService } from '../../services/github/profileAnalyzer.service.js';
import { GitHubUsernameSchema } from '@sfg/shared';

export const githubRoutes: FastifyPluginAsync = async (fastify) => {
  const analyzerService = new ProfileAnalyzerService();

  // Fetch & analyze GitHub public profile
  fastify.get('/github/profile/:username', async (request, reply) => {
    const { username } = request.params as { username: string };
    const valid = GitHubUsernameSchema.safeParse({ username });
    if (!valid.success) {
      return reply.status(400).send({ error: 'Invalid username format' });
    }

    try {
      const profileModel = await analyzerService.analyzeProfile(username);
      return profileModel;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return reply.status(400).send({ error: msg });
    }
  });

  // Analyze profile with custom override
  fastify.post('/github/analyze', async (request, reply) => {
    const { username } = (request.body as { username?: string }) || {};
    if (!username) {
      return reply.status(400).send({ error: 'Username parameter is required' });
    }

    try {
      const profileModel = await analyzerService.analyzeProfile(username);
      return profileModel;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return reply.status(400).send({ error: msg });
    }
  });
};
