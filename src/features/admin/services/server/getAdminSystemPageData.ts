import type { TAdminEmbeddingStatusResult, TAiSettings, TAiTaskOverride, TCacheRow } from '@/types/admin';
import { AI_GRADING_TASK_KEYS, AI_SETTING_KEYS } from '@/constants/admin';
import { logger } from '@/libs/Logger';
import { parseAdminEmbeddingStatus, parseAiGradingOverride } from '@/libs/validations/ai-settings';
import { cacheApi, configApi } from '@/utils/server-api';
import { toCacheRows } from '../../utils/cache-rows';

/** The six AI settings in one request. A key the BE does not have is null, so the env default applies. */
export async function readAiSettings(): Promise<TAiSettings> {
  const stored = await configApi.getSystems(AI_SETTING_KEYS);

  const entries = AI_SETTING_KEYS.map(key => [key, typeof stored[key] === 'string' ? stored[key] : null] as const);

  return Object.fromEntries(entries) as TAiSettings;
}

/** The grading override, read from its first key. The save writes both keys together, so one key stands for both. */
export async function readGradingOverride(): Promise<TAiTaskOverride | null> {
  const stored = await configApi.getSystems(AI_GRADING_TASK_KEYS);

  return parseAiGradingOverride(stored[AI_GRADING_TASK_KEYS[0]]);
}

/** The embedding model state. A failed read is an error result, so the rest of the page still loads. */
export async function readEmbeddingStatus(): Promise<TAdminEmbeddingStatusResult> {
  try {
    return parseAdminEmbeddingStatus(await configApi.getEmbedding());
  } catch (error) {
    logger.error('Failed to load embedding status:', { error });
    return { status: 'error' };
  }
}

/** Everything the system page shows: the AI settings, the grading override, the embedding model and the cache rows, read in parallel. */
export async function getAdminSystemPageData(): Promise<{
  aiSettings: TAiSettings;
  gradingOverride: TAiTaskOverride | null;
  embedding: TAdminEmbeddingStatusResult;
  cacheRows: TCacheRow[];
}> {
  const [aiSettings, gradingOverride, embedding, cacheStats] = await Promise.all([readAiSettings(), readGradingOverride(), readEmbeddingStatus(), cacheApi.stats()]);

  return { aiSettings, gradingOverride, embedding, cacheRows: toCacheRows(cacheStats) };
}
