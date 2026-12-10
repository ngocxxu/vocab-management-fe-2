import type { APIRequestContext } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { API, AUTH_FILE } from './fixtures';

// Shared test data for QA screenshots. It is created once per run, as the E2E user, through the
// backend API (the same way e2e/vocab-crud.spec.ts does it). A shot's `path` may use these placeholders,
// and each one is replaced with the real id:
//   {folderId}   the QA language folder
//   {wordId}     the first QA word
//   {trainerId}  the QA FSRS trainer with flip cards (its review page has cards)
//   {typedTrainerId}  the same words in an FSRS trainer with typed answers
// To support a new kind of record, add a placeholder here and create it in createQaData().
// The E2E database is reset on every run, so these rows are new each time.

export const PLACEHOLDERS = ['folderId', 'wordId', 'trainerId', 'typedTrainerId'] as const;
export type TPlaceholder = (typeof PLACEHOLDERS)[number];
export type TQaData = Record<TPlaceholder, string>;

const FOLDER_NAME = 'QA Folder';
const WORD_ONE = 'qa-word-one';
const WORD_TWO = 'qa-word-two';
const TRAINER_NAME = 'QA FSRS Trainer';
const TYPED_TRAINER_NAME = 'QA FSRS Typed Trainer';

// The GUEST plan allows 2 language folders and 20 new vocabs a day, so only one folder and two words are made.
let dataPromise: Promise<TQaData> | undefined;

export function isPlaceholder(name: string): name is TPlaceholder {
  return (PLACEHOLDERS as readonly string[]).includes(name);
}

export function accessToken(): string {
  const state = JSON.parse(readFileSync(AUTH_FILE, 'utf8')) as { cookies: { name: string; value: string }[] };
  const token = state.cookies.find(cookie => cookie.name === 'accessToken')?.value;
  if (!token) {
    throw new Error('No accessToken cookie in the saved e2e session');
  }
  return token;
}

// The list endpoint answers { items: [...] } (see ResponseAPI in src/types/index.ts).
async function firstWordTypeId(request: APIRequestContext): Promise<string> {
  const response = await request.get(`${API}/word-types`);
  expect(response.ok(), await response.text()).toBe(true);
  const body = (await response.json()) as { items: { id: string }[] };
  const first = body.items[0];
  if (!first) {
    throw new Error('QA seed: no word types in the E2E database (prisma/seed.ts should create them)');
  }
  return first.id;
}

async function createFolder(request: APIRequestContext): Promise<string> {
  const response = await request.post(`${API}/language-folders`, {
    data: { name: FOLDER_NAME, folderColor: '#3b82f6', sourceLanguageCode: 'en', targetLanguageCode: 'vi' },
  });
  expect(response.ok(), await response.text()).toBe(true);
  return ((await response.json()) as { id: string }).id;
}

async function createVocab(request: APIRequestContext, folderId: string, wordTypeId: string, word: string): Promise<string> {
  const response = await request.post(`${API}/vocabs`, {
    data: {
      textSource: word,
      languageFolderId: folderId,
      sourceLanguageCode: 'en',
      targetLanguageCode: 'vi',
      textTargets: [
        {
          wordTypeId,
          textTarget: `${word} (vi)`,
          grammar: '',
          explanationSource: `Test explanation for ${word}.`,
          explanationTarget: `Giải thích thử cho ${word}.`,
          subjects: [],
          vocabExamples: [],
        },
      ],
    },
  });
  expect(response.ok(), await response.text()).toBe(true);
  return ((await response.json()) as { id: string }).id;
}

async function createFsrsTrainer(request: APIRequestContext, name: string, questionType: 'FLIP_CARD' | 'FILL_IN_THE_BLANK', vocabIds: string[]): Promise<string> {
  const response = await request.post(`${API}/vocab-trainers`, {
    data: {
      name,
      status: 'IN_PROCESS',
      questionType,
      mode: 'FSRS',
      vocabAssignmentIds: vocabIds,
    },
  });
  expect(response.ok(), await response.text()).toBe(true);
  return ((await response.json()) as { id: string }).id;
}

async function createQaData(request: APIRequestContext): Promise<TQaData> {
  const folderId = await createFolder(request);
  const wordTypeId = await firstWordTypeId(request);
  const wordId = await createVocab(request, folderId, wordTypeId, WORD_ONE);
  const wordTwoId = await createVocab(request, folderId, wordTypeId, WORD_TWO);
  const vocabIds = [wordId, wordTwoId];
  const trainerId = await createFsrsTrainer(request, TRAINER_NAME, 'FLIP_CARD', vocabIds);
  const typedTrainerId = await createFsrsTrainer(request, TYPED_TRAINER_NAME, 'FILL_IN_THE_BLANK', vocabIds);
  return { folderId, wordId, trainerId, typedTrainerId };
}

// Creates the data once per run. Every shot in the run then reads the same ids.
function getQaData(newContext: () => Promise<APIRequestContext>): Promise<TQaData> {
  if (!dataPromise) {
    dataPromise = (async () => {
      const request = await newContext();
      try {
        return await createQaData(request);
      } finally {
        await request.dispose();
      }
    })();
  }
  return dataPromise;
}

// Returns the shot path with every placeholder replaced. A path without placeholders creates nothing.
export async function resolveShotPath(
  shotPath: string,
  newContext: () => Promise<APIRequestContext>,
): Promise<string> {
  if (!shotPath.includes('{')) {
    return shotPath;
  }

  const data = await getQaData(newContext);
  return shotPath.replace(/\{(\w+)\}/g, (match: string, name: string) => {
    if (!isPlaceholder(name)) {
      throw new Error(`QA: unknown placeholder ${match}. Use one of: ${PLACEHOLDERS.join(', ')}`);
    }
    return data[name];
  });
}
