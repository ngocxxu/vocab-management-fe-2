import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    // Guide Markdown under src/content is read at runtime, not run as code, so keep it out of coverage.
    coverage: { provider: 'v8', include: ['src/**/*.{ts,tsx,js,jsx,mjs,cjs,mts,cts}'], reporter: ['text', 'lcov'] },
  },
});
