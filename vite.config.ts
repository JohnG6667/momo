import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import content from './src/data/content.json' with { type: 'json' };
import { publicRoutes } from './src/utils/publicRoutes.ts';

const routePaths = new Set(publicRoutes(content.works, content.series));

export default defineConfig({
  base: (process.env.MOMO_BASE_PATH || '/').replace(/\/*$/, '/'),
  plugins: [
    react(),
    {
      name: 'static-directory-preview',
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          const url = new URL(request.url || '/', 'http://localhost');
          const base = server.config.base;
          const route = '/' + url.pathname.slice(base.length);
          if (url.pathname.startsWith(base) && route !== '/' && routePaths.has(route)) {
            response.statusCode = 308;
            response.setHeader('Location', `${url.pathname}/${url.search}`);
            response.end();
            return;
          }
          next();
        });
      },
    },
  ],
  server: {
    fs: { deny: ['**/referencias/**', '**/incoming/**', '**/.git/**', '**/.env*'] },
    watch: {
      ignored: ['**/qa/**', '**/playwright-report/**', '**/test-results/**'],
      awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 50 },
    },
  },
  build: { chunkSizeWarningLimit: 1100 },
});
