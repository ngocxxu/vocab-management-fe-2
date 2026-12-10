import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { z } from 'zod';
import { ADMIN_AUTH_FILE, AUTH_FILE } from './fixtures';
import { accessToken, isPlaceholder, PLACEHOLDERS, resolveShotPath } from './qa-seed';

// PR screenshots. Taken by .github/workflows/qa-screenshots.yml and by hand with
// `QA_SCREENSHOTS=1 pnpm exec playwright test --grep @qa` (see docs/e2e.md).
// Each PR lists its shots in e2e/qa-shots.json: at most 5, light mode only.
// playwright.config.ts skips @qa tests unless QA_SCREENSHOTS is set, and the manifest is read only then.
// The E2E database is reset on every run, so the screens show test data only.

const MANIFEST_FILE = path.resolve(__dirname, 'qa-shots.json');
const OUT_DIR = path.resolve(__dirname, '..', 'qa-screenshots');
const MAX_SHOTS = 5;
const MAX_STEPS = 4;
const VIEWPORT_HEIGHT = 900;

// Named clicks a shot can ask for. Each one waits until the page shows what it leads to,
// so the screenshot never catches a half-loaded state.
const STEP_NAMES = ['start-review', 'show-answer', 'check-typed'] as const;
type TStep = (typeof STEP_NAMES)[number];

async function runStep(page: Page, step: TStep): Promise<void> {
  if (step === 'start-review') {
    await page.getByRole('button', { name: /^Start \d+ questions?/ }).click();
    // A flip card shows "Show answer", a typed card shows the answer field. Only one of them exists per card.
    await expect(page.getByRole('button', { name: /^Show answer/ }).or(page.locator('input[id^="answer-"]'))).toBeVisible();
    return;
  }

  if (step === 'check-typed') {
    await page.locator('input[id^="answer-"]').fill('wrong guess');
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await expect(page.getByRole('group', { name: 'How well did you remember it?' })).toBeVisible();
    return;
  }

  await page.getByRole('button', { name: /^Show answer/ }).click();
  await expect(page.getByRole('button', { name: /^Good,/ })).toBeVisible();
}

const shotSchema = z.strictObject({
  name: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/, 'use lowercase letters, digits and dashes (max 40)'),
  // Placeholders such as {trainerId} are filled from the shared QA data. See e2e/qa-seed.ts.
  path: z.string()
    .regex(/^\/(?!\/)\S*$/, 'start with one "/" and use no spaces')
    .refine(value => [...value.matchAll(/\{(\w+)\}/g)].every(match => isPlaceholder(match[1] ?? '')), {
      message: `unknown placeholder in path; use only ${PLACEHOLDERS.map(name => `{${name}}`).join(', ')}`,
    }),
  width: z.number().int().min(320).max(1920),
  // Named clicks to make before the screenshot, in order. See STEPS below.
  steps: z.array(z.enum(STEP_NAMES)).max(MAX_STEPS).optional(),
});

const manifestSchema = z.strictObject({
  pr: z.number().int().positive(),
  shots: z.array(shotSchema).min(1).max(MAX_SHOTS),
});

type TShot = z.infer<typeof shotSchema>;

// Reads the manifest only in QA mode, so a normal run never needs the file.
function readShots(): TShot[] {
  if (!process.env.QA_SCREENSHOTS) {
    return [];
  }

  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  } catch (error: unknown) {
    throw new Error(`QA: could not read ${MANIFEST_FILE} (see docs/e2e.md): ${String(error)}`);
  }

  const parsed = manifestSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`QA: invalid ${MANIFEST_FILE}:\n${z.prettifyError(parsed.error)}`);
  }

  const { pr, shots } = parsed.data;
  const expectedPr = process.env.QA_PR_NUMBER;
  if (expectedPr && pr !== Number(expectedPr)) {
    throw new Error(`QA: ${MANIFEST_FILE} is for PR #${pr}, but this run is for PR #${expectedPr}. Set "pr" to this PR's number.`);
  }

  if (new Set(shots.map(shot => shot.name)).size !== shots.length) {
    throw new Error(`QA: shot names in ${MANIFEST_FILE} must be unique`);
  }

  return shots;
}

// Names keep the manifest order (01-, 02-, ...), so the PR comment lists the shots in that order.
function screenshotFile(shot: TShot, index: number): string {
  return `${String(index + 1).padStart(2, '0')}-${shot.name}--${shot.width}.png`;
}

for (const [index, shot] of readShots().entries()) {
  test.describe(shot.name, () => {
    // Admin pages need the admin login. Every other page uses the user login.
    test.use({
      storageState: shot.path.startsWith('/admin') ? ADMIN_AUTH_FILE : AUTH_FILE,
      viewport: { width: shot.width, height: VIEWPORT_HEIGHT },
      colorScheme: 'light',
    });

    test(`${shot.name} @qa`, async ({ page, playwright }) => {
      // Fills placeholders with the shared QA data first, so the page opens with real ids.
      const url = await resolveShotPath(shot.path, () => playwright.request.newContext({
        extraHTTPHeaders: { Authorization: `Bearer ${accessToken()}` },
      }));
      await page.goto(url);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      // next-themes puts the `dark` class on <html>. Checking it keeps a dark page out of a light-mode set.
      await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
      for (const step of shot.steps ?? []) {
        await runStep(page, step);
      }
      await page.evaluate(async () => {
        await document.fonts.ready;
      });

      // Created here, not at import, so a normal run does not make the folder.
      fs.mkdirSync(OUT_DIR, { recursive: true });
      await page.screenshot({
        path: path.join(OUT_DIR, screenshotFile(shot, index)),
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
      });
    });
  });
}
