import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    host: process.env.VITE_HOST ?? '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:3001' },
    // File events do not cross from Windows into containers, so Docker turns on polling.
    watch: { usePolling: process.env.VITE_POLL === 'true' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Keep readable class names, so tests never depend on generated ones.
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
