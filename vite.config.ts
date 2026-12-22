import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serves the game from /<repo>/. Without this every asset fails on the live link.
  base: '/prismwatch/',
  server: { port: 5178, watch: { ignored: ['**/.worktrees/**', '**/.claude/**'] } },
  preview: { port: 4178, strictPort: true },
  // Phaser is one large file on its own, loaded after the page shows.
  build: { chunkSizeWarningLimit: 1600 },
});
