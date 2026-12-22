import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts', 'tools/**/*.test.ts'],
    exclude: ['node_modules/**', 'dist/**', '.worktrees/**', '.claude/**'],
  },
});
