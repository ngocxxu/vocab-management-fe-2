'use client';

import type { TAdminEmbeddingStatusResult, TAiSettings, TAiTaskOverride, TCacheRow } from '@/types/admin';
import { ChartSquare } from '@solar-icons/react/ssr';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { AiEmbeddingModelField } from './AiEmbeddingModelField';
import { AiSettingsPanel } from './AiSettingsPanel';
import { CacheStatsPanel } from './CacheStatsPanel';

type TAdminSystemPanelProps = Readonly<{
  aiSettings: TAiSettings;
  gradingOverride: TAiTaskOverride | null;
  embedding: TAdminEmbeddingStatusResult;
  cacheRows: TCacheRow[];
}>;

/** The system page: the AI settings on top, the app caches below. AI usage has its own page. */
export function AdminSystemPanel({ aiSettings, gradingOverride, embedding, cacheRows }: TAdminSystemPanelProps) {
  const t = useTranslations('admin.system');
  const tAi = useTranslations('admin.system.ai');

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="admin-system-ai" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="admin-system-ai" className="text-lg font-semibold">{t('sections.ai')}</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/ai-usage">
              <ChartSquare weight="BoldDuotone" size={16} aria-hidden="true" />
              {tAi('viewUsage')}
            </Link>
          </Button>
        </div>
        <AiEmbeddingModelField embedding={embedding} />
        {/* Keyed by the stored values, so the drafts restart from the server after each save. */}
        <AiSettingsPanel
          key={JSON.stringify([aiSettings, gradingOverride])}
          settings={aiSettings}
          gradingOverride={gradingOverride}
        />
      </section>

      <section aria-labelledby="admin-system-cache" className="flex flex-col gap-4">
        <h2 id="admin-system-cache" className="text-lg font-semibold">{t('sections.cache')}</h2>
        <CacheStatsPanel rows={cacheRows} />
      </section>
    </div>
  );
}
