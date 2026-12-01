import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { API, AUTH_FILE } from './fixtures';

const RUN_ID = process.env.E2E_RUN_ID;
const FIRST = `e2e-feed-first-${RUN_ID}`;
const SECOND = `e2e-feed-second-${RUN_ID}`;
const TARGET = `e2e-feed-target-${RUN_ID}`;

let folderId = '';

function listUrl(): string {
  return `/vocab-list?languageFolderId=${folderId}&sourceLanguageCode=en&targetLanguageCode=vi`;
}

function accessToken(): string {
  const state = JSON.parse(readFileSync(AUTH_FILE, 'utf8')) as { cookies: { name: string; value: string }[] };
  const token = state.cookies.find(cookie => cookie.name === 'accessToken')?.value;
  if (!token) {
    throw new Error('No accessToken cookie in the saved e2e session');
  }
  return token;
}

function wordRow(page: Page, text: string) {
  return page.getByRole('row').filter({ hasText: text });
}

function feedDialog(page: Page) {
  return page.getByRole('dialog', { name: 'Feed' });
}

// On a cold dev server a click can land before React hydrates and do nothing. Retry until the panel opens.
async function openFeed(page: Page, text: string) {
  const openButton = wordRow(page, text).getByRole('button', { name: 'Open feed' });
  await expect(async () => {
    await openButton.click();
    await expect(feedDialog(page)).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 30_000 });
}

// Words are created through the backend API, so the test starts from a known list. The panel itself is tested through the UI.
test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({
    extraHTTPHeaders: { Authorization: `Bearer ${accessToken()}` },
  });

  const folder = await api.post(`${API}/language-folders`, {
    data: { name: `E2E Feed Folder ${RUN_ID}`, folderColor: '#3b82f6', sourceLanguageCode: 'en', targetLanguageCode: 'vi' },
  });
  expect(folder.ok(), await folder.text()).toBe(true);
  folderId = ((await folder.json()) as { id: string }).id;

  for (const textSource of [FIRST, SECOND]) {
    const vocab = await api.post(`${API}/vocabs`, {
      data: {
        textSource,
        languageFolderId: folderId,
        sourceLanguageCode: 'en',
        targetLanguageCode: 'vi',
        textTargets: [{ textTarget: `${TARGET}-${textSource}` }],
      },
    });
    expect(vocab.ok(), await vocab.text()).toBe(true);
  }

  await api.dispose();
});

test('opens the feed from the Text Source cell and closes it with Escape', async ({ page }) => {
  await page.goto(listUrl());

  const openButton = wordRow(page, FIRST).getByRole('button', { name: 'Open feed' });
  await wordRow(page, FIRST).getByText(FIRST, { exact: true }).hover();
  await expect(openButton).toHaveCSS('opacity', '1');

  await openFeed(page, FIRST);
  await expect(feedDialog(page).getByRole('heading', { level: 3, name: FIRST })).toBeVisible();
  await expect(page).toHaveURL(/openFeed=/);

  await page.keyboard.press('Escape');
  await expect(feedDialog(page)).toBeHidden();
  await expect(page).not.toHaveURL(/openFeed=/);
});

test('closes with the close button, keeps the list params, and opens a second word', async ({ page }) => {
  await page.goto(listUrl());

  await openFeed(page, FIRST);
  await feedDialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(feedDialog(page)).toBeHidden();
  await expect(page).toHaveURL(new RegExp(`languageFolderId=${folderId}`));
  await expect(page).not.toHaveURL(/openFeed=/);

  await openFeed(page, SECOND);
  await expect(feedDialog(page).getByRole('heading', { level: 3, name: SECOND })).toBeVisible();
  await feedDialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(feedDialog(page)).toBeHidden();
});

test('keeps the panel open after a refresh', async ({ page }) => {
  await page.goto(listUrl());

  await openFeed(page, SECOND);
  await page.reload();

  await expect(feedDialog(page).getByRole('heading', { level: 3, name: SECOND })).toBeVisible();
  await expect(page).toHaveURL(/openFeed=/);
});

test('opens the feed from the collapse view too', async ({ page }) => {
  await page.goto(`${listUrl()}&view=collapse`);

  await openFeed(page, FIRST);
  await expect(feedDialog(page).getByRole('heading', { level: 3, name: FIRST })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(feedDialog(page)).toBeHidden();
});
