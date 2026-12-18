import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['__tests__/**/*.test.ts'],
    setupFiles: ['./vitest.setup.ts'],
    env: {
      IS_TEST: 'true',
      IS_MOCK_ENABLED: 'true'
    },
    coverage: {
      provider: 'v8',
      directory: 'coverage',
      reporter: ['text', 'lcov'],
      thresholds: {
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90
      }
    },
    testTimeout: 60000
  }
});
