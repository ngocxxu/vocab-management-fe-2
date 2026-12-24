import type { TAiUsageFilter } from '@/types/admin';
import type { TAiUsageWindow } from '../utils/ai-task-usage';
import { Suspense } from 'react';
import { getAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { AiTaskUsageResults } from './AiTaskUsageResults';
import { AiTaskUsageSkeleton } from './AiTaskUsageSkeleton';
import { AiTaskUsageWindow } from './AiTaskUsageWindow';

type TAiTaskUsageSectionProps = Readonly<{
  usageWindow: TAiUsageWindow;
  filter: TAiUsageFilter;
  query: string;
}>;

/**
 * The AI usage page body: the window controls, then the usage for that window.
 * The key on Suspense shows the skeleton again when the window, the filter or the search text changes.
 */
export async function AiTaskUsageSection({ usageWindow, filter, query }: TAiTaskUsageSectionProps) {
  const labels = await getAiTaskUsageLabels();

  return (
    <section aria-label={labels.title} className="flex flex-col gap-6">
      <AiTaskUsageWindow usageWindow={usageWindow} labels={labels} />
      <Suspense
        key={`${usageWindow.days}:${filter}:${query}`}
        fallback={<AiTaskUsageSkeleton label={labels.loading} />}
      >
        <AiTaskUsageResults days={usageWindow.days} filter={filter} query={query} labels={labels} />
      </Suspense>
    </section>
  );
}
