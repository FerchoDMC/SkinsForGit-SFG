import { FastifyPluginAsync } from 'fastify';
import { ReadmeService } from '../../services/readme/readme.service.js';
import { GitService } from '../../services/git/git.service.js';
import { ReadmeDocument } from '@sfg/readme-engine';
import { ThemeDefinition } from '@sfg/shared';

export const readmeRoutes = (gitService: GitService): FastifyPluginAsync => {
  const readmeService = new ReadmeService();

  return async (fastify) => {
    // Analyze active repository & generate default document blocks
    fastify.get('/readme/analyze', async (_request, reply) => {
      const activePath = gitService.getActiveRepositoryPath();
      if (!activePath) {
        return reply.status(400).send({ error: 'No repository is currently open' });
      }
      return readmeService.analyzeRepository(activePath);
    });

    // Render ReadmeDocument to Markdown with active theme tokens
    fastify.post('/readme/render', async (request, reply) => {
      const { document, theme } = (request.body as { document?: ReadmeDocument; theme?: ThemeDefinition }) || {};
      if (!document) {
        return reply.status(400).send({ error: 'Document payload is required' });
      }
      const markdown = readmeService.render(document, theme);
      return { markdown };
    });

    // Export README.md to active repository directory
    fastify.post('/readme/export', async (request, reply) => {
      const activePath = gitService.getActiveRepositoryPath();
      if (!activePath) {
        return reply.status(400).send({ error: 'No repository is currently open' });
      }
      const { markdown } = (request.body as { markdown?: string }) || {};
      if (!markdown) {
        return reply.status(400).send({ error: 'Markdown content is required' });
      }
      return readmeService.exportReadme(activePath, markdown);
    });
  };
};
