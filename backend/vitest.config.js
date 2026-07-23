import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 30000, // integration tests spin up an in-memory MongoDB, which can take a moment
    hookTimeout: 60000, // first-run binary download for mongodb-memory-server can be slow
  },
});
