import type { TAiTaskUsageSummary, TAiUsageFilter } from '@/types/admin';
import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { filterAiUsageSummary, isEmptyAiTaskUsage, summarizeAiUsage } from '../utils/ai-task-usage';
import { AiTaskUsageCards } from './AiTaskUsageCards';
import { AiTaskUsageKpis } from './AiTaskUsageKpis';
import { AiTaskUsageTable } from './AiTaskUsageTable';
import { AiTaskUsageToolbar } from './AiTaskUsageToolbar';

type TAiTaskUsageReadyProps = Readonly<{
  summary: TAiTaskUsageSummary;
  days: number;
  filter: TAiUsageFilter;
  query: string;
  labels: TAiTaskUsageLabels;
}>;

/**
 * The loaded usage: headline numbers, the filter and search bar, then the table and the phone cards.
 * The headline numbers and the chip counts use every task. The filter and search only change the table.
 */
export function AiTaskUsageReady({ summary, days, filter, query, labels }: TAiTaskUsageReadyProps) {
  const kpis = summarizeAiUsage(summary);
  const shown = filterAiUsageSummary(summary, filter, query, task => labels.task[task]);
  const counts = {
    'all': kpis.totalTasks,
    'with-calls': kpis.activeTasks,
    'idle': kpis.totalTasks - kpis.activeTasks,
  };
  const hasMatches = shown.tasks.length > 0 || shown.embeddings.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {isEmptyAiTaskUsage(summary)
        ? <p role="status" className="text-sm text-muted-foreground">{labels.empty}</p>
        : null}
      <AiTaskUsageKpis kpis={kpis} days={days} labels={labels} />
      <AiTaskUsageToolbar days={days} filter={filter} query={query} counts={counts} labels={labels} />
      {hasMatches
        ? (
            <>
              <AiTaskUsageTable summary={shown} labels={labels} />
              <AiTaskUsageCards summary={shown} labels={labels} />
            </>
          )
        : <p role="status" className="text-sm text-muted-foreground">{labels.noMatch}</p>}
      <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <p>{labels.timesNote}</p>
        <p>{labels.footerCount(summary.tasks.length)}</p>
      </div>
    </div>
  );
}
