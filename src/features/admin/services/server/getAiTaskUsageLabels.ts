import { getTranslations } from 'next-intl/server';
import { AI_PROVIDERS, AI_TASK_KINDS, AI_TASK_SOURCES, AI_USAGE_EMBEDDING_TASKS, AI_USAGE_TASKS } from '@/constants/admin';
import type { TAiProvider, TAiTaskKind, TAiTaskSource, TAiUsageEmbeddingTask, TAiUsageFilter, TAiUsageTask } from '@/types/admin';

export type TAiUsageColumn = 'task' | 'provider' | 'calls' | 'success' | 'failures' | 'latency' | 'timeout' | 'cancelled' | 'rejected' | 'error' | 'median' | 'p95' | 'lastUsed';

// The message key for each filter chip. The key names do not match the filter values, so the map sits in one place.
const FILTER_MESSAGE_KEYS: Record<TAiUsageFilter, string> = {
  'all': 'filter.all',
  'with-calls': 'filter.withCalls',
  'idle': 'filter.idle',
};

/** Every string and formatter the AI usage block shows. It is read on the server, so the sync UI only gets plain values. */
export type TAiTaskUsageLabels = {
  title: string;
  description: string;
  windowControl: string;
  customLabel: string;
  apply: string;
  timesNote: string;
  empty: string;
  retry: string;
  loading: string;
  tableCaption: string;
  noCalls: string;
  notReady: string;
  overrideLabel: string;
  inUseLabel: string;
  none: string;
  embeddingNote: string;
  embeddingsTitle: string;
  noValue: string;
  noLatency: string;
  utcBadge: string;
  failureShort: string;
  failureFull: string;
  p95Short: string;
  kpi: Record<'totalCalls' | 'successRate' | 'medianLatency' | 'activeTasks', string>;
  searchLabel: string;
  searchPlaceholder: string;
  noMatch: string;
  idleDetail: (count: number) => string;
  failuresDetail: (count: number) => string;
  latencyDetail: (value: number) => string;
  footerCount: (count: number) => string;
  filterLabel: (filter: TAiUsageFilter, count: number) => string;
  rateLimited: string;
  loadError: string;
  columns: Record<TAiUsageColumn, string>;
  task: Record<TAiUsageTask | TAiUsageEmbeddingTask, string>;
  kind: Record<TAiTaskKind, string>;
  source: Record<TAiTaskSource, string>;
  provider: Record<TAiProvider, string>;
  successDetail: (count: number) => string;
  percent: (value: number) => string;
  latency: (ms: number) => string;
  presetDays: (days: number) => string;
  windowLabel: (days: number) => string;
  invalidDays: (windowText: string) => string;
};

type TTranslate = (key: string, values?: Record<string, number | string>) => string;

// Object.fromEntries loses the key type, so the cast sits in this one place.
function toLabelMap<TKey extends string>(keys: readonly TKey[], translate: (key: TKey) => string): Record<TKey, string> {
  return Object.fromEntries(keys.map(key => [key, translate(key)] as const)) as Record<TKey, string>;
}

function buildColumnLabels(translate: TTranslate): Record<TAiUsageColumn, string> {
  return {
    provider: translate('columns.provider'),
    calls: translate('columns.calls'),
    success: translate('columns.success'),
    timeout: translate('columns.timeout'),
    cancelled: translate('columns.cancelled'),
    rejected: translate('columns.rejected'),
    error: translate('columns.error'),
    median: translate('columns.median'),
    p95: translate('columns.p95'),
    lastUsed: translate('columns.lastUsed'),
    task: translate('columns.task'),
    failures: translate('columns.failures'),
    latency: translate('columns.latency'),
  };
}

function buildFormatters(translate: TTranslate): Pick<TAiTaskUsageLabels, 'successDetail' | 'percent' | 'latency' | 'presetDays' | 'windowLabel' | 'invalidDays'> {
  return {
    successDetail: count => translate('successDetail', { count }),
    percent: value => translate('percentValue', { value }),
    latency: ms => translate('latencyValue', { value: ms }),
    presetDays: days => translate('presetDays', { days }),
    windowLabel: days => translate('windowLabel', { days }),
    invalidDays: windowText => translate('invalidDays', { window: windowText }),
  };
}

/** The copy for the KPI cards, the filter chips, the search box and the footer. */
function buildKpiAndFilterLabels(translate: TTranslate): Pick<TAiTaskUsageLabels, 'utcBadge' | 'failureShort' | 'failureFull' | 'p95Short' | 'kpi' | 'searchLabel' | 'searchPlaceholder' | 'noMatch' | 'idleDetail' | 'failuresDetail' | 'latencyDetail' | 'footerCount' | 'filterLabel'> {
  return {
    utcBadge: translate('utcBadge'),
    failureShort: translate('failureShort'),
    failureFull: translate('failureFull'),
    p95Short: translate('p95Short'),
    kpi: {
      totalCalls: translate('kpi.totalCalls'),
      successRate: translate('kpi.successRate'),
      medianLatency: translate('kpi.medianLatency'),
      activeTasks: translate('kpi.activeTasks'),
    },
    searchLabel: translate('searchLabel'),
    searchPlaceholder: translate('searchPlaceholder'),
    noMatch: translate('noMatch'),
    idleDetail: count => translate('idleDetail', { count }),
    failuresDetail: count => translate('failuresDetail', { count }),
    latencyDetail: value => translate('latencyDetail', { value }),
    footerCount: count => translate('footerCount', { count }),
    filterLabel: (filter, count) => translate(FILTER_MESSAGE_KEYS[filter], { count }),
  };
}

/** Reads the AI usage copy once. Each namespace is read in parallel. */
export async function getAiTaskUsageLabels(): Promise<TAiTaskUsageLabels> {
  const [usage, ai, system, errors] = await Promise.all([
    getTranslations('admin.system.usage'),
    getTranslations('admin.system.ai'),
    getTranslations('admin.system'),
    getTranslations('errors'),
  ]);

  return {
    title: usage('title'),
    description: usage('description'),
    windowControl: usage('windowControl'),
    customLabel: usage('customLabel'),
    apply: usage('apply'),
    timesNote: usage('timesNote'),
    empty: usage('empty'),
    retry: usage('retry'),
    loading: usage('loading'),
    tableCaption: usage('tableCaption'),
    noCalls: usage('noCalls'),
    notReady: usage('notReady'),
    overrideLabel: usage('overrideLabel'),
    inUseLabel: usage('inUseLabel'),
    none: usage('none'),
    embeddingNote: usage('embeddingNote'),
    embeddingsTitle: usage('embeddingsTitle'),
    noValue: usage('noValue'),
    noLatency: usage('noLatency'),
    rateLimited: errors('status.tooManyRequests'),
    loadError: system('loadError'),
    columns: buildColumnLabels(usage),
    task: toLabelMap([...AI_USAGE_TASKS, ...AI_USAGE_EMBEDDING_TASKS], id => usage(`tasks.${id}`)),
    kind: toLabelMap(AI_TASK_KINDS, kind => usage(`kind.${kind}`)),
    source: toLabelMap(AI_TASK_SOURCES, source => usage(`source.${source}`)),
    provider: toLabelMap(AI_PROVIDERS, provider => ai(`providers.${provider}`)),
    ...buildFormatters(usage),
    ...buildKpiAndFilterLabels(usage),
  };
}
