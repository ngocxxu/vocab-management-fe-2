import type { ReactNode } from 'react';
import type { TAiTaskUsageGroup, TAiTaskUsageItem, TAiTaskUsageSummary, TAiUsageEmbeddingTask } from '@/types/admin';
import type { TAiTaskUsageLabels, TAiUsageColumn } from '../services/server/getAiTaskUsageLabels';
import { cn } from '@/libs/utils';
import { Badge } from '@/shared/ui/badge';
import { formatUtcMinute, sortUsageRows } from '../utils/ai-task-usage';
import { LatencyValue, MissingValue, ProviderModel, SuccessValue, TaskConfigLines } from './AiTaskUsageParts';

// The columns of the desktop table, in order. The task cell is the first column, so each group reads as one block.
const TABLE_COLUMNS: readonly TAiUsageColumn[] = ['task', 'provider', 'calls', 'success', 'failures', 'latency', 'lastUsed'];
const TABLE_COLUMN_COUNT = TABLE_COLUMNS.length;

type TAiTaskUsageTableProps = Readonly<{
  summary: TAiTaskUsageSummary;
  labels: TAiTaskUsageLabels;
}>;

/** Desktop view: one block per task. Each provider and model is a row inside it. Shown from xl up, and scrolls sideways if it is narrower. */
export function AiTaskUsageTable({ summary, labels }: TAiTaskUsageTableProps) {
  return (
    <div className="hidden overflow-x-auto rounded-xl border border-border bg-card xl:block">
      <table className="w-full min-w-[56rem] text-sm">
        <caption className="sr-only">{labels.tableCaption}</caption>
        <TableHead labels={labels} />
        {summary.tasks.map(group => (
          <AiTaskUsageGroupRows
            key={group.task}
            cell={<TaskCell group={group} labels={labels} />}
            idleProvider={group.effective
              ? <ProviderModel provider={group.effective.provider} model={group.effective.model} labels={labels} />
              : <MissingValue label={labels.notReady} />}
            usage={group.usage}
            labels={labels}
          />
        ))}
        {summary.embeddings.length > 0
          ? (
              <tbody>
                <tr className="bg-muted/30">
                  <th scope="colgroup" colSpan={TABLE_COLUMN_COUNT} className="px-4 py-3 text-left font-semibold text-foreground">
                    {labels.embeddingsTitle}
                  </th>
                </tr>
              </tbody>
            )
          : null}
        {summary.embeddings.map(group => (
          <AiTaskUsageGroupRows
            key={group.task}
            cell={<EmbeddingCell task={group.task} labels={labels} />}
            idleProvider={<MissingValue label={labels.noValue} />}
            usage={group.usage}
            labels={labels}
          />
        ))}
      </table>
    </div>
  );
}

function TableHead({ labels }: { labels: TAiTaskUsageLabels }) {
  return (
    <thead>
      <tr className="bg-muted/30 text-xs font-semibold text-muted-foreground">
        {TABLE_COLUMNS.map(column => (
          <th key={column} scope="col" className={cn('px-4 py-3 whitespace-nowrap', column === 'task' || column === 'provider' ? 'text-left' : 'text-right')}>
            {labels.columns[column]}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function TaskCell({ group, labels }: { group: TAiTaskUsageGroup; labels: TAiTaskUsageLabels }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-foreground">{labels.task[group.task]}</span>
        <Badge variant="secondary">{labels.kind[group.kind]}</Badge>
      </div>
      <TaskConfigLines configured={group.configured} effective={group.effective} labels={labels} />
    </div>
  );
}

function EmbeddingCell({ task, labels }: { task: TAiUsageEmbeddingTask; labels: TAiTaskUsageLabels }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-semibold text-foreground">{labels.task[task]}</span>
      <span className="text-xs font-normal text-muted-foreground">{labels.embeddingNote}</span>
    </div>
  );
}

type TAiTaskUsageGroupRowsProps = Readonly<{
  /** The task name and its notes. It fills the first column, across all rows of the group. */
  cell: ReactNode;
  /** The provider shown when the group has no calls. */
  idleProvider: ReactNode;
  usage: TAiTaskUsageItem[];
  labels: TAiTaskUsageLabels;
}>;

/**
 * One group: a row per provider and model with calls, or a single idle row. The task cell spans the rows,
 * so an idle task still shows its name and the provider it would use.
 */
function AiTaskUsageGroupRows({ cell, idleProvider, usage, labels }: TAiTaskUsageGroupRowsProps) {
  const rows = sortUsageRows(usage);

  if (rows.length === 0) {
    return (
      <tbody>
        <tr className="border-b border-border text-muted-foreground">
          <td className="px-4 py-3 align-top">{cell}</td>
          <td className="px-4 py-3 align-top">{idleProvider}</td>
          <td className="px-4 py-3 text-right align-top tabular-nums">0</td>
          <td className="px-4 py-3 text-right align-top"><MissingValue label={labels.noValue} /></td>
          <td className="px-4 py-3 text-right align-top"><MissingValue label={labels.noValue} /></td>
          <td className="px-4 py-3 text-right align-top"><MissingValue label={labels.noLatency} /></td>
          <td className="px-4 py-3 text-right align-top text-xs whitespace-nowrap">{labels.noCalls}</td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {rows.map((item, index) => (
        <AiTaskUsageTableRow
          key={`${item.provider}:${item.model}`}
          cell={index === 0 ? <td rowSpan={rows.length} className="px-4 py-3 align-top">{cell}</td> : null}
          item={item}
          labels={labels}
        />
      ))}
    </tbody>
  );
}

type TAiTaskUsageTableRowProps = Readonly<{
  cell: ReactNode;
  item: TAiTaskUsageItem;
  labels: TAiTaskUsageLabels;
}>;

/** One provider and model. Rows with calls get a light tint, so the active tasks stand out from the idle ones. */
function AiTaskUsageTableRow({ cell, item, labels }: TAiTaskUsageTableRowProps) {
  return (
    <tr className={cn('border-b border-border text-foreground', item.calls > 0 && 'bg-primary/5')}>
      {cell}
      <td className="px-4 py-3 align-top"><ProviderModel provider={item.provider} model={item.model} labels={labels} /></td>
      <td className="px-4 py-3 text-right align-top font-semibold tabular-nums">{item.calls}</td>
      <td className="px-4 py-3 text-right align-top tabular-nums"><SuccessValue item={item} labels={labels} /></td>
      <td className="px-4 py-3 text-right align-top tabular-nums"><FailureValue item={item} labels={labels} /></td>
      <td className="px-4 py-3 text-right align-top tabular-nums">
        <span className="flex flex-col items-end gap-0.5">
          <LatencyValue latencyMs={item.latencyP50Ms} labels={labels} />
          <span className="text-xs text-muted-foreground">
            {`${labels.p95Short}: `}
            <LatencyValue latencyMs={item.latencyP95Ms} labels={labels} />
          </span>
        </span>
      </td>
      <td className="px-4 py-3 text-right align-top whitespace-nowrap text-muted-foreground tabular-nums">{formatUtcMinute(item.lastUsedAt)}</td>
    </tr>
  );
}

/** The four failure counts in one cell: timeout, cancelled, rejected, error. The short labels are visible, the full names are for screen readers. */
function FailureValue({ item, labels }: { item: TAiTaskUsageItem; labels: TAiTaskUsageLabels }) {
  return (
    <span className="flex flex-col items-end gap-0.5">
      <span>{`${item.timeout} / ${item.cancelled} / ${item.rejected} / ${item.error}`}</span>
      <span className="text-xs text-muted-foreground" aria-hidden="true">{labels.failureShort}</span>
      <span className="sr-only">{labels.failureFull}</span>
    </span>
  );
}
