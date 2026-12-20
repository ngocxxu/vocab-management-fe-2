import type { TAiSettings, TCacheRow } from '@/types/admin';
import { AI_SETTING_KEYS } from '@/constants/admin';
import { cacheApi, configApi } from '@/utils/server-api';
import { toCacheRows } from '../../utils/cache-rows';

/** The six AI settings in one request. A key the BE does not have is null, so the env default applies. */
export async function readAiSettings(): Promise<TAiSettings> {
  const stored = await configApi.getSystems(AI_SETTING_KEYS);

  const entries = AI_SETTING_KEYS.map(key => [key, typeof stored[key] === 'string' ? stored[key] : null] as const);

  return Object.fromEntries(entries) as TAiSettings;
}

/** Everything the system page shows: the AI settings and the cache rows, read in parallel. */
export async function getAdminSystemPageData(): Promise<{ aiSettings: TAiSettings; cacheRows: TCacheRow[] }> {
  const [aiSettings, cacheStats] = await Promise.all([readAiSettings(), cacheApi.stats()]);

  return { aiSettings, cacheRows: toCacheRows(cacheStats) };
}
