import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    env: { TASKS_DB: ':memory:' },
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
