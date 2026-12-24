import type { TAiUsageFilter } from '@/types/admin';
import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { getAdminAiTaskSummary } from '@/actions/admin-system';
import { AiTaskUsageFailure } from './AiTaskUsageFailure';
import { AiTaskUsageReady } from './AiTaskUsageReady';

type TAiTaskUsageResultsProps = Readonly<{
  days: number;
  filter: TAiUsageFilter;
  query: string;
  labels: TAiTaskUsageLabels;
}>;

/** Loads the usage for one window on the server. The returned status decides which view renders. */
export async function AiTaskUsageResults({ days, filter, query, labels }: TAiTaskUsageResultsProps) {
  const result = await getAdminAiTaskSummary({ days });

  if (result.status === 'ok') {
    return <AiTaskUsageReady summary={result.summary} days={days} filter={filter} query={query} labels={labels} />;
  }

  return <AiTaskUsageFailure status={result.status} labels={labels} />;
}
