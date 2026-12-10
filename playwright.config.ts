import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

// Test-only Auth0 accounts live in .env.e2e. Next and the backend read that file themselves, but the
// test runner does not, so load it here before any spec imports fixtures.
const E2E_ENV = path.resolve(__dirname, '.env.e2e');
if (fs.existsSync(E2E_ENV)) {
  process.loadEnvFile(E2E_ENV);
}

// One id per run; workers inherit it. Target users are named from it, so reruns never collide.
process.env.E2E_RUN_ID ??= String(Date.now());

const BE_DIR = process.env.E2E_BE_DIR ?? path.resolve(__dirname, '../vocab-management-be-2');
const PREFLIGHT = path.resolve(__dirname, 'e2e/preflight.mjs');

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000, // the first page hit compiles in next dev
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1, // shared database
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  // Traces store typed input and network requests, so they can hold passwords and session cookies.
  // CI turns them off (GitHub Actions sets CI=true). Local runs keep a trace for each failed test.
  use: { baseURL: 'http://localhost:3101', trace: process.env.CI ? 'off' : 'retain-on-failure' },
  webServer: [
    {
      // Backend on :3100 with a freshly migrated + seeded vocab_e2e database on every run.
      // webServer starts before globalSetup, so the reset has to live in this command.
      cwd: BE_DIR,
      command: `node ${PREFLIGHT} && pnpm exec env-cmd -f .env.e2e prisma migrate reset --force && pnpm exec env-cmd -f .env.e2e nodemon`,
      url: 'http://localhost:3100/api/v1/health',
      reuseExistingServer: false,
      timeout: 180_000,
      stdout: 'pipe',
    },
    {
      // Own build dir, so a `pnpm dev` already running in this folder does not hold the lock.
      command: 'E2E_DIST_DIR=.next-e2e pnpm exec dotenv -e .env.e2e -- next dev --turbopack --port 3101',
      url: 'http://localhost:3101/',
      reuseExistingServer: true,
      timeout: 180_000,
    },
  ],
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'e2e/.auth/user.json' },
      dependencies: ['setup'],
      // @qa tests take the PR screenshots (see docs/e2e.md). They run only when QA_SCREENSHOTS is set.
      grepInvert: process.env.QA_SCREENSHOTS ? undefined : /@qa/,
    },
  ],
});
