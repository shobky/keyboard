import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const repoRoot = path.resolve(import.meta.dirname, '..');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@content': path.join(repoRoot, 'content') },
  },
  // content/ lives at the repo root, outside the Vite root.
  server: { port: 5173, strictPort: true, fs: { allow: [repoRoot] } },
  test: { include: ['src/**/*.test.ts'] },
});
