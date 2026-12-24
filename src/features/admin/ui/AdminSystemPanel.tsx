'use client';

import type { TAdminEmbeddingStatusResult, TAiSettings, TCacheRow } from '@/types/admin';
import { useTranslations } from 'next-intl';
import { AiEmbeddingModelField } from './AiEmbeddingModelField';
import { AiSettingsPanel } from './AiSettingsPanel';
import { CacheStatsPanel } from './CacheStatsPanel';

type TAdminSystemPanelProps = Readonly<{
  aiSettings: TAiSettings;
  embedding: TAdminEmbeddingStatusResult;
  cacheRows: TCacheRow[];
}>;

/** The system page: the AI settings on top, the app caches below. AI usage has its own page. */
export function AdminSystemPanel({ aiSettings, embedding, cacheRows }: TAdminSystemPanelProps) {
  const t = useTranslations('admin.system');

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="admin-system-ai" className="flex flex-col gap-4">
        <h2 id="admin-system-ai" className="text-lg font-semibold">{t('sections.ai')}</h2>
        <AiEmbeddingModelField embedding={embedding} />
        <AiSettingsPanel settings={aiSettings} />
      </section>

      <section aria-labelledby="admin-system-cache" className="flex flex-col gap-4">
        <h2 id="admin-system-cache" className="text-lg font-semibold">{t('sections.cache')}</h2>
        <CacheStatsPanel rows={cacheRows} />
      </section>
    </div>
  );
}
