import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    fs: { deny: ['**/referencias/**', '**/incoming/**', '**/.git/**', '**/.env*'] },
    watch: {
      ignored: ['**/qa/**', '**/playwright-report/**', '**/test-results/**'],
      awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 50 },
    },
  },
  build: { chunkSizeWarningLimit: 1100 },
});
