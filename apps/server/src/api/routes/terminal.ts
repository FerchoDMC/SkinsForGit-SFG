import { FastifyPluginAsync } from 'fastify';
import { TerminalService } from '../../services/terminal/terminal.service.js';
import { GitService } from '../../services/git/git.service.js';

export const terminalRoutes = (gitService: GitService): FastifyPluginAsync => {
  const terminalService = new TerminalService();

  return async (fastify) => {
    // Execute a scoped, whitelisted Git command
    fastify.post('/terminal/exec', async (request, reply) => {
      const activePath = gitService.getActiveRepositoryPath();
      if (!activePath) {
        return reply.status(400).send({ error: 'No repository is currently open' });
      }

      const { command } = (request.body as { command?: string }) || {};
      if (!command) {
        return reply.status(400).send({ error: 'Command parameter is required' });
      }

      const result = await terminalService.executeCommand(command, activePath);
      return result;
    });
  };
};
