import type { TAdminEmbeddingStatusResult, TAiSettings, TCacheRow } from '@/types/admin';
import { AI_SETTING_KEYS } from '@/constants/admin';
import { logger } from '@/libs/Logger';
import { parseAdminEmbeddingStatus } from '@/libs/validations/ai-settings';
import { cacheApi, configApi } from '@/utils/server-api';
import { toCacheRows } from '../../utils/cache-rows';

/** The six AI settings in one request. A key the BE does not have is null, so the env default applies. */
export async function readAiSettings(): Promise<TAiSettings> {
  const stored = await configApi.getSystems(AI_SETTING_KEYS);

  const entries = AI_SETTING_KEYS.map(key => [key, typeof stored[key] === 'string' ? stored[key] : null] as const);

  return Object.fromEntries(entries) as TAiSettings;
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

/** Everything the system page shows: the AI settings, the embedding model and the cache rows, read in parallel. */
export async function getAdminSystemPageData(): Promise<{ aiSettings: TAiSettings; embedding: TAdminEmbeddingStatusResult; cacheRows: TCacheRow[] }> {
  const [aiSettings, embedding, cacheStats] = await Promise.all([readAiSettings(), readEmbeddingStatus(), cacheApi.stats()]);

  return { aiSettings, embedding, cacheRows: toCacheRows(cacheStats) };
}
