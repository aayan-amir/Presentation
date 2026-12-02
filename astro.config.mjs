import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: {
    server: {
      watch: {
        ignored: ['**/.model-tools/**', '**/.npm-cache/**', '**/.test-browsers/**', '**/test-results/**'],
      },
    },
  },
});
