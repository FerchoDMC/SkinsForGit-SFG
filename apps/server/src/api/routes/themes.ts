import { FastifyPluginAsync } from 'fastify';
import { ThemeService } from '../../services/themes/theme.service.js';
import { DatabaseAdapter } from '../../adapters/database.adapter.js';

export const themeRoutes = (dbAdapter: DatabaseAdapter): FastifyPluginAsync => {
  const themeService = new ThemeService(dbAdapter);

  return async (fastify) => {
    // Get all theme definitions
    fastify.get('/themes', async () => {
      return themeService.getAllThemes();
    });

    // Get active theme preference
    fastify.get('/themes/active', async () => {
      const key = themeService.getActiveThemeKey();
      const theme = themeService.getThemeByKey(key);
      return { key, theme };
    });

    // Set active theme preference
    fastify.post('/themes/active', async (request, reply) => {
      const { key } = (request.body as { key?: string }) || {};
      if (!key) {
        return reply.status(400).send({ error: 'Theme key is required' });
      }

      const res = themeService.setActiveThemeKey(key);
      if (!res.success) {
        return reply.status(400).send({ error: res.error });
      }
      return res;
    });

    // Save custom theme definition
    fastify.post('/themes/custom', async (request, reply) => {
      const res = themeService.saveCustomTheme(request.body);
      if (!res.success) {
        return reply.status(400).send({ error: res.error });
      }
      return res;
    });
  };
};
