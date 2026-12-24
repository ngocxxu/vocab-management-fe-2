import type { TAiTaskUsageItem, TAiTaskUsageSummary } from '@/types/admin';
import en from '@/locales/en.json';
import vi from '@/locales/vi.json';
import { describe, expect, it } from 'vitest';
import { AI_PROVIDERS, AI_USAGE_EMBEDDING_TASKS, AI_USAGE_TASKS } from '@/constants/admin';
import { formatUtcMinute, isAiProvider, isEmptyAiTaskUsage, parseAiUsageDays, sortUsageRows, toLatencyMs, toRatePercent } from './ai-task-usage';

function usageItem(overrides: Partial<TAiTaskUsageItem> = {}): TAiTaskUsageItem {
  return {
    provider: 'groq',
    model: 'model-a',
    calls: 1,
    ok: 1,
    timeout: 0,
    cancelled: 0,
    rejected: 0,
    error: 0,
    successRate: 1,
    latencyP50Ms: 100,
    latencyP95Ms: 200,
    lastUsedAt: '2026-12-23T10:00:00.000Z',
    ...overrides,
  };
}

function summaryWith(usage: TAiTaskUsageItem[]): TAiTaskUsageSummary {
  return {
    days: 7,
    since: '2026-12-16T10:00:00.000Z',
    tasks: [{ task: 'chat', kind: 'chat', configured: null, effective: null, usage }],
    embeddings: [{ task: 'vocab-embedding', usage: [] }],
  };
}

describe('parseAiUsageDays', () => {
  it('uses 7 days and marks it valid when there is no days parameter', () => {
    expect(parseAiUsageDays(undefined)).toEqual({ days: 7, raw: '7', isValid: true });
  });

  it.each([['1', 1], ['30', 30], ['7', 7], ['07', 7]])('reads %s as %i days', (raw, days) => {
    expect(parseAiUsageDays(raw)).toEqual({ days, raw, isValid: true });
  });

  it.each(['', '0', '31', '7.5', 'abc', ' 7', '-1', '100'])('falls back to 7 days and marks %j invalid', (raw) => {
    expect(parseAiUsageDays(raw)).toEqual({ days: 7, raw, isValid: false });
  });

  it('falls back to 7 days and marks a repeated parameter invalid', () => {
    expect(parseAiUsageDays(['7', '8'])).toEqual({ days: 7, raw: '', isValid: false });
  });
});

describe('toRatePercent', () => {
  it('turns a 0 to 1 rate into a percent with one decimal', () => {
    expect(toRatePercent(0.98444)).toBe(98.4);
    expect(toRatePercent(0.5)).toBe(50);
  });

  it('keeps 0 and 100 exact', () => {
    expect(toRatePercent(0)).toBe(0);
    expect(toRatePercent(1)).toBe(100);
  });

  it('returns null when there is no rate', () => {
    expect(toRatePercent(null)).toBeNull();
  });
});

describe('toLatencyMs', () => {
  it('rounds a latency to whole milliseconds', () => {
    expect(toLatencyMs(849.6)).toBe(850);
    expect(toLatencyMs(0)).toBe(0);
  });

  it('returns null when there is no latency', () => {
    expect(toLatencyMs(null)).toBeNull();
  });
});

describe('sortUsageRows', () => {
  it('sorts by calls, highest first, then by provider and model', () => {
    const rows = [
      usageItem({ provider: 'groq', model: 'b', calls: 3 }),
      usageItem({ provider: 'gemini', model: 'z', calls: 5 }),
      usageItem({ provider: 'groq', model: 'a', calls: 3 }),
    ];

    expect(sortUsageRows(rows).map(row => `${row.provider}/${row.model}`)).toEqual(['gemini/z', 'groq/a', 'groq/b']);
  });

  it('does not change the rows it was given', () => {
    const rows = [usageItem({ model: 'b', calls: 1 }), usageItem({ model: 'a', calls: 9 })];

    sortUsageRows(rows);

    expect(rows.map(row => row.model)).toEqual(['b', 'a']);
  });
});

describe('isEmptyAiTaskUsage', () => {
  it('is true when no task or embedding made a call', () => {
    expect(isEmptyAiTaskUsage(summaryWith([]))).toBe(true);
  });

  it('is false when one row has calls', () => {
    expect(isEmptyAiTaskUsage(summaryWith([usageItem({ calls: 2 })]))).toBe(false);
  });
});

describe('isAiProvider', () => {
  it.each(AI_PROVIDERS)('accepts %s', (provider) => {
    expect(isAiProvider(provider)).toBe(true);
  });

  it('rejects a provider the BE does not route to', () => {
    expect(isAiProvider('openai')).toBe(false);
  });
});

describe('formatUtcMinute', () => {
  it('formats an ISO instant as UTC, to the minute', () => {
    expect(formatUtcMinute('2026-12-23T10:05:33.123Z')).toBe('2026-12-23 10:05');
  });
});

describe('usage copy', () => {
  const taskIds = [...AI_USAGE_TASKS, ...AI_USAGE_EMBEDDING_TASKS];

  it.each([['en', en], ['vi', vi]])('has a non-empty task label for every task in %s', (_locale, messages) => {
    const tasks = messages.admin.system.usage.tasks as Record<string, string>;

    for (const id of taskIds) {
      expect(tasks[id], `missing tasks.${id}`).toBeTruthy();
    }
  });
});
