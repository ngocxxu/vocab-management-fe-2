import type { TAiProvider, TAiTaskUsageItem, TAiTaskUsageSummary, TAiUsageEmbeddingTask, TAiUsageFilter, TAiUsageTask } from '@/types/admin';
import { AI_PROVIDERS, AI_USAGE_DEFAULT_DAYS, AI_USAGE_FILTERS, AI_USAGE_MAX_DAYS, AI_USAGE_MIN_DAYS, AI_USAGE_QUERY_MAX_LENGTH } from '@/constants/admin';

const DAYS_PATTERN = /^\d{1,2}$/;

/** The usage window read from the URL. `raw` is the text the days field shows. */
export type TAiUsageWindow = Readonly<{
  days: number;
  raw: string;
  isValid: boolean;
}>;

/**
 * Reads the ?days= value. A whole number from 1 to 30 is used as it is. Anything else, or a repeated parameter,
 * falls back to the default window and is marked invalid, so the block can say so.
 */
export function parseAiUsageDays(value: string | string[] | undefined): TAiUsageWindow {
  if (value === undefined) {
    return { days: AI_USAGE_DEFAULT_DAYS, raw: String(AI_USAGE_DEFAULT_DAYS), isValid: true };
  }
  if (typeof value !== 'string') {
    return { days: AI_USAGE_DEFAULT_DAYS, raw: '', isValid: false };
  }

  const days = DAYS_PATTERN.test(value) ? Number(value) : Number.NaN;
  const isValid = days >= AI_USAGE_MIN_DAYS && days <= AI_USAGE_MAX_DAYS;

  return isValid
    ? { days, raw: value, isValid: true }
    : { days: AI_USAGE_DEFAULT_DAYS, raw: value, isValid: false };
}

/** Turns a 0 to 1 success rate into a percent with one decimal. Null stays null. */
export function toRatePercent(rate: number | null): number | null {
  return rate === null ? null : Math.round(rate * 1000) / 10;
}

/** Rounds a latency to whole milliseconds. Null stays null. */
export function toLatencyMs(latencyMs: number | null): number | null {
  return latencyMs === null ? null : Math.round(latencyMs);
}

/** Orders usage rows for display: most calls first, then provider and model. Returns a new array. */
export function sortUsageRows(rows: readonly TAiTaskUsageItem[]): TAiTaskUsageItem[] {
  return [...rows].sort((a, b) => b.calls - a.calls || a.provider.localeCompare(b.provider) || a.model.localeCompare(b.model));
}

/** True when no AI task and no embedding task made a call in the window. */
export function isEmptyAiTaskUsage(summary: TAiTaskUsageSummary): boolean {
  const rows = [
    ...summary.tasks.flatMap(group => group.usage),
    ...summary.embeddings.flatMap(group => group.usage),
  ];

  return rows.every(row => row.calls === 0);
}

const KNOWN_PROVIDERS: readonly string[] = AI_PROVIDERS;

/** True for a provider the BE routes AI calls to, so it has a name in the copy. */
export function isAiProvider(value: string): value is TAiProvider {
  return KNOWN_PROVIDERS.includes(value);
}

/** Formats an ISO instant as UTC to the minute, for example 2026-12-23 10:05. The text does not depend on the locale. */
export function formatUtcMinute(iso: string): string {
  return new Date(iso).toISOString().slice(0, 16).replace('T', ' ');
}

/** Reads ?status=. Anything that is not a known filter means 'all'. */
export function parseAiUsageFilter(value: string | string[] | undefined): TAiUsageFilter {
  return AI_USAGE_FILTERS.find(filter => filter === value) ?? 'all';
}

/** Reads ?q=. A repeated parameter counts as empty, and the text is cut to the max length. */
export function parseAiUsageQuery(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim().slice(0, AI_USAGE_QUERY_MAX_LENGTH) : '';
}

function countCalls(usage: readonly TAiTaskUsageItem[]): number {
  return usage.reduce((total, item) => total + item.calls, 0);
}

function matchesFilter(usage: readonly TAiTaskUsageItem[], filter: TAiUsageFilter): boolean {
  if (filter === 'all') {
    return true;
  }
  const hasCalls = countCalls(usage) > 0;

  return filter === 'with-calls' ? hasCalls : !hasCalls;
}

function matchesQuery(needle: string, parts: ReadonlyArray<string | null | undefined>): boolean {
  return needle === '' || parts.some(part => part?.toLowerCase().includes(needle));
}

/**
 * Keeps the groups that match the filter and the search text. The search reads the task name, the providers and the models.
 * `labelOf` gives the task's display name. Returns a new summary; the window and the day count are unchanged.
 */
export function filterAiUsageSummary(
  summary: TAiTaskUsageSummary,
  filter: TAiUsageFilter,
  query: string,
  labelOf: (task: TAiUsageTask | TAiUsageEmbeddingTask) => string,
): TAiTaskUsageSummary {
  const needle = query.trim().toLowerCase();

  return {
    ...summary,
    tasks: summary.tasks.filter(group => matchesFilter(group.usage, filter) && matchesQuery(needle, [
      labelOf(group.task),
      group.configured?.provider,
      group.configured?.model,
      group.effective?.provider,
      group.effective?.model,
      ...group.usage.flatMap(item => [item.provider, item.model]),
    ])),
    embeddings: summary.embeddings.filter(group => matchesFilter(group.usage, filter) && matchesQuery(needle, [
      labelOf(group.task),
      ...group.usage.flatMap(item => [item.provider, item.model]),
    ])),
  };
}

export type TAiUsageKpis = Readonly<{
  totalCalls: number;
  okCalls: number;
  /** ok / calls, from 0 to 1. Null when there are no calls. */
  successRate: number | null;
  /** Call-weighted average of the per-model medians. Not a true overall median: the BE sends no overall value. */
  medianLatencyMs: number | null;
  /** Call-weighted average of the per-model p95 values. Same caveat as the median. */
  p95LatencyMs: number | null;
  activeTasks: number;
  totalTasks: number;
}>;

/** Weights each row's value by its successful calls, and skips rows with no value or no success. */
function weightedLatency(rows: readonly TAiTaskUsageItem[], pick: (item: TAiTaskUsageItem) => number | null): number | null {
  const timed = rows.filter(item => item.ok > 0 && pick(item) !== null);
  const weight = timed.reduce((total, item) => total + item.ok, 0);
  if (weight === 0) {
    return null;
  }

  return timed.reduce((total, item) => total + (pick(item) ?? 0) * item.ok, 0) / weight;
}

/** The four headline numbers for the window. They use every task, so a filter does not change them. */
export function summarizeAiUsage(summary: TAiTaskUsageSummary): TAiUsageKpis {
  const rows = [...summary.tasks, ...summary.embeddings].flatMap(group => group.usage);
  const totalCalls = rows.reduce((total, item) => total + item.calls, 0);
  const okCalls = rows.reduce((total, item) => total + item.ok, 0);

  return {
    totalCalls,
    okCalls,
    successRate: totalCalls === 0 ? null : okCalls / totalCalls,
    medianLatencyMs: weightedLatency(rows, item => item.latencyP50Ms),
    p95LatencyMs: weightedLatency(rows, item => item.latencyP95Ms),
    activeTasks: summary.tasks.filter(group => countCalls(group.usage) > 0).length,
    totalTasks: summary.tasks.length,
  };
}
