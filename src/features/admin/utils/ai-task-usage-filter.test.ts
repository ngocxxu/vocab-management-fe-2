import type { TAiTaskUsageSummary } from '@/types/admin';
import { describe, expect, it } from 'vitest';
import { filterAiUsageSummary, parseAiUsageFilter, parseAiUsageQuery, summarizeAiUsage } from './ai-task-usage';

const usedRow = {
  provider: 'groq',
  model: 'whisper-large-v3-turbo',
  calls: 4,
  ok: 3,
  timeout: 1,
  cancelled: 0,
  rejected: 0,
  error: 0,
  successRate: 0.75,
  latencyP50Ms: 1000,
  latencyP95Ms: 2000,
  lastUsedAt: '2026-12-23T10:00:00.000Z',
};

const summary: TAiTaskUsageSummary = {
  days: 7,
  since: '2026-12-16T00:00:00.000Z',
  tasks: [
    {
      task: 'audio-transcription',
      kind: 'audio',
      configured: null,
      effective: { provider: 'groq', model: 'whisper-large-v3-turbo', source: 'default' },
      usage: [usedRow],
    },
    {
      task: 'chat',
      kind: 'chat',
      configured: { provider: 'openrouter', model: 'some-chat-model' },
      effective: null,
      usage: [],
    },
  ],
  embeddings: [{ task: 'vocab-embedding', usage: [] }],
};

const labelOf = (task: string) => task;

describe('parseAiUsageFilter', () => {
  it('keeps a known filter and falls back to all for anything else', () => {
    expect(parseAiUsageFilter('idle')).toBe('idle');
    expect(parseAiUsageFilter('with-calls')).toBe('with-calls');
    expect(parseAiUsageFilter('nope')).toBe('all');
    expect(parseAiUsageFilter(['idle', 'idle'])).toBe('all');
    expect(parseAiUsageFilter(undefined)).toBe('all');
  });
});

describe('parseAiUsageQuery', () => {
  it('trims the text and treats a repeated parameter as empty', () => {
    expect(parseAiUsageQuery('  groq  ')).toBe('groq');
    expect(parseAiUsageQuery(['a', 'b'])).toBe('');
    expect(parseAiUsageQuery(undefined)).toBe('');
  });

  it('cuts text longer than the max length', () => {
    expect(parseAiUsageQuery('x'.repeat(500))).toHaveLength(100);
  });
});

describe('filterAiUsageSummary', () => {
  it('keeps only tasks with calls for with-calls, and only idle tasks for idle', () => {
    expect(filterAiUsageSummary(summary, 'with-calls', '', labelOf).tasks.map(group => group.task)).toEqual(['audio-transcription']);
    expect(filterAiUsageSummary(summary, 'idle', '', labelOf).tasks.map(group => group.task)).toEqual(['chat']);
  });

  it('matches the search text against the task name, provider and model, ignoring case', () => {
    expect(filterAiUsageSummary(summary, 'all', 'WHISPER', labelOf).tasks).toHaveLength(1);
    expect(filterAiUsageSummary(summary, 'all', 'openrouter', labelOf).tasks.map(group => group.task)).toEqual(['chat']);
    expect(filterAiUsageSummary(summary, 'all', 'no-such-thing', labelOf).tasks).toEqual([]);
  });
});

describe('summarizeAiUsage', () => {
  it('counts calls, success and active tasks over every task, whatever the filter', () => {
    const kpis = summarizeAiUsage(summary);

    expect(kpis.totalCalls).toBe(4);
    expect(kpis.okCalls).toBe(3);
    expect(kpis.successRate).toBeCloseTo(0.75);
    expect(kpis.activeTasks).toBe(1);
    expect(kpis.totalTasks).toBe(2);
    expect(kpis.medianLatencyMs).toBe(1000);
    expect(kpis.p95LatencyMs).toBe(2000);
  });

  it('returns null rates and latencies when nothing was called', () => {
    const empty: TAiTaskUsageSummary = { ...summary, tasks: [], embeddings: [] };
    const kpis = summarizeAiUsage(empty);

    expect(kpis.successRate).toBeNull();
    expect(kpis.medianLatencyMs).toBeNull();
    expect(kpis.p95LatencyMs).toBeNull();
  });
});
