import { describe, expect, it, vi } from 'vitest';
import { AI_PROVIDERS, AI_TASK_KINDS, AI_TASK_SOURCES, AI_USAGE_EMBEDDING_TASKS, AI_USAGE_TASKS } from '@/constants/admin';
import { getAiTaskUsageLabels } from './getAiTaskUsageLabels';

// Echoes each key with its namespace and values, so the test can check which key each label reads.
vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string, values?: Record<string, unknown>) =>
    `${namespace}.${key}${values ? `(${Object.values(values).join(', ')})` : ''}`,
}));

describe('getAiTaskUsageLabels', () => {
  it('has a label for every AI task and every embedding task', async () => {
    const labels = await getAiTaskUsageLabels();

    expect(Object.keys(labels.task).sort()).toEqual([...AI_USAGE_TASKS, ...AI_USAGE_EMBEDDING_TASKS].sort());
    expect(labels.task.chat).toBe('admin.system.usage.tasks.chat');
  });

  it('has a name for every provider and a label for every kind and source', async () => {
    const labels = await getAiTaskUsageLabels();

    expect(Object.keys(labels.provider).sort()).toEqual([...AI_PROVIDERS].sort());
    expect(labels.provider.groq).toBe('admin.system.ai.providers.groq');
    expect(Object.keys(labels.kind).sort()).toEqual([...AI_TASK_KINDS].sort());
    expect(Object.keys(labels.source).sort()).toEqual([...AI_TASK_SOURCES].sort());
    expect(labels.source.default).toBe('admin.system.usage.source.default');
  });

  it('builds the parameterised labels with their values', async () => {
    const labels = await getAiTaskUsageLabels();

    expect(labels.successDetail(3)).toBe('admin.system.usage.successDetail(3)');
    expect(labels.percent(98.4)).toBe('admin.system.usage.percentValue(98.4)');
    expect(labels.latency(850)).toBe('admin.system.usage.latencyValue(850)');
    expect(labels.presetDays(30)).toBe('admin.system.usage.presetDays(30)');
    expect(labels.windowLabel(7)).toBe('admin.system.usage.windowLabel(7)');
    expect(labels.invalidDays('Last 7 days')).toBe('admin.system.usage.invalidDays(Last 7 days)');
  });

  it('reads the column headers from the usage namespace', async () => {
    const labels = await getAiTaskUsageLabels();

    expect(labels.columns.lastUsed).toBe('admin.system.usage.columns.lastUsed');
    expect(labels.columns.p95).toBe('admin.system.usage.columns.p95');
  });

  it('reads the rate-limit and load-error copy from the shared namespaces', async () => {
    const labels = await getAiTaskUsageLabels();

    expect(labels.rateLimited).toBe('errors.status.tooManyRequests');
    expect(labels.loadError).toBe('admin.system.loadError');
  });
});
