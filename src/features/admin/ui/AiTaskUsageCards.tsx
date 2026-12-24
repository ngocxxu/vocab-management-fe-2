import type { ReactNode } from 'react';
import type { TRowCardField } from '@/components/shared/row-card-cells';
import type { TAiTaskUsageItem, TAiTaskUsageSummary } from '@/types/admin';
import type { TAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { DataTableRowCard } from '@/components/shared/DataTableRowCard';
import { Badge } from '@/shared/ui/badge';
import { formatUtcMinute, sortUsageRows } from '../utils/ai-task-usage';
import { CountValue, LatencyValue, ProviderModel, SuccessValue, TaskConfigLines } from './AiTaskUsageParts';

type TAiTaskUsageCardsProps = Readonly<{
  summary: TAiTaskUsageSummary;
  labels: TAiTaskUsageLabels;
}>;

/** Phone and tablet view: one card per provider and model, grouped by task. Hidden from xl up, where the table shows instead. */
export function AiTaskUsageCards({ summary, labels }: TAiTaskUsageCardsProps) {
  return (
    <div className="flex flex-col gap-6 xl:hidden">
      {summary.tasks.map(group => (
        <AiTaskUsageCardGroup
          key={group.task}
          title={<h4 className="text-sm font-semibold text-foreground">{labels.task[group.task]}</h4>}
          meta={<Badge variant="secondary">{labels.kind[group.kind]}</Badge>}
          header={<TaskConfigLines configured={group.configured} effective={group.effective} labels={labels} />}
          usage={group.usage}
          labels={labels}
        />
      ))}
      <h4 className="text-sm font-semibold text-foreground">{labels.embeddingsTitle}</h4>
      {summary.embeddings.map(group => (
        <AiTaskUsageCardGroup
          key={group.task}
          title={<span className="text-sm font-semibold text-foreground">{labels.task[group.task]}</span>}
          header={<p className="text-xs text-muted-foreground">{labels.embeddingNote}</p>}
          usage={group.usage}
          labels={labels}
        />
      ))}
    </div>
  );
}

type TAiTaskUsageCardGroupProps = Readonly<{
  title: ReactNode;
  meta?: ReactNode;
  header: ReactNode;
  usage: TAiTaskUsageItem[];
  labels: TAiTaskUsageLabels;
}>;

function AiTaskUsageCardGroup({ title, meta, header, usage, labels }: TAiTaskUsageCardGroupProps) {
  const rows = sortUsageRows(usage);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          {title}
          {meta}
        </div>
        {header}
      </div>
      {rows.length === 0
        ? <p className="text-sm text-muted-foreground">{labels.noCalls}</p>
        : rows.map(item => (
            <DataTableRowCard
              key={`${item.provider}:${item.model}`}
              title={<ProviderModel provider={item.provider} model={item.model} labels={labels} />}
              fields={buildUsageFields(item, labels)}
            />
          ))}
    </div>
  );
}

/** Label and value lines for one usage row. The labels are plain strings, as the row card needs. */
function buildUsageFields(item: TAiTaskUsageItem, labels: TAiTaskUsageLabels): TRowCardField[] {
  return [
    { id: 'calls', label: labels.columns.calls, value: item.calls },
    { id: 'success', label: labels.columns.success, value: <SuccessValue item={item} labels={labels} /> },
    { id: 'timeout', label: labels.columns.timeout, value: <CountValue count={item.timeout} kind="timeout" /> },
    { id: 'cancelled', label: labels.columns.cancelled, value: item.cancelled },
    { id: 'rejected', label: labels.columns.rejected, value: item.rejected },
    { id: 'error', label: labels.columns.error, value: <CountValue count={item.error} kind="error" /> },
    { id: 'median', label: labels.columns.median, value: <LatencyValue latencyMs={item.latencyP50Ms} labels={labels} /> },
    { id: 'p95', label: labels.columns.p95, value: <LatencyValue latencyMs={item.latencyP95Ms} labels={labels} /> },
    { id: 'lastUsed', label: labels.columns.lastUsed, value: formatUtcMinute(item.lastUsedAt) },
  ];
}
