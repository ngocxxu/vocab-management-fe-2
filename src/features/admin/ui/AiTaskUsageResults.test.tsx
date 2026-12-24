// @vitest-environment jsdom
import type { TAiTaskUsageGroup, TAiTaskUsageResult, TAiTaskUsageSummary } from '@/types/admin';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getAiTaskUsageLabels } from '../services/server/getAiTaskUsageLabels';
import { AiTaskUsageResults } from './AiTaskUsageResults';

const refresh = vi.hoisted(() => vi.fn());
const getAdminAiTaskSummary = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({ useRouter: vi.fn(() => ({ refresh })) }));
vi.mock('@/actions/admin-system', () => ({ getAdminAiTaskSummary }));
// Echoes each key with its namespace and values, so the test reads which copy is shown.
vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string, values?: Record<string, unknown>) =>
    `${namespace}.${key}${values ? `(${Object.values(values).join(', ')})` : ''}`,
}));

const usageRow = {
  provider: 'groq',
  model: 'openai/gpt-oss-120b',
  calls: 12,
  ok: 11,
  timeout: 1,
  cancelled: 0,
  rejected: 0,
  error: 0,
  successRate: 0.91667,
  latencyP50Ms: 850.4,
  latencyP95Ms: 1200.2,
  lastUsedAt: '2026-12-23T10:05:33.000Z',
};

const chatGroup: TAiTaskUsageGroup = {
  task: 'chat',
  kind: 'chat',
  configured: { provider: 'groq', model: 'openai/gpt-oss-120b' },
  effective: { provider: 'groq', model: 'openai/gpt-oss-120b', source: 'task' },
  usage: [usageRow],
};

const summary: TAiTaskUsageSummary = {
  days: 7,
  since: '2026-12-16T10:00:00.000Z',
  tasks: [
    chatGroup,
    { task: 'subject-suggestion', kind: 'text', configured: null, effective: null, usage: [] },
  ],
  embeddings: [{ task: 'vocab-search-embedding', usage: [] }],
};

const emptySummary: TAiTaskUsageSummary = {
  ...summary,
  tasks: [{ task: 'chat', kind: 'chat', configured: null, effective: null, usage: [] }],
  embeddings: [{ task: 'vocab-embedding', usage: [] }],
};

async function renderResults(result: TAiTaskUsageResult) {
  getAdminAiTaskSummary.mockResolvedValue(result);
  const labels = await getAiTaskUsageLabels();

  render(await AiTaskUsageResults({ days: 7, filter: 'all', query: '', labels }));
}

describe('ai task usage results', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows the rate-limit message and a retry button that refreshes the page', async () => {
    await renderResults({ status: 'rate-limited' });

    expect(screen.getByRole('alert').textContent).toContain('errors.status.tooManyRequests');

    fireEvent.click(screen.getByRole('button', { name: 'admin.system.usage.retry' }));

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('shows the load error and a retry button', async () => {
    await renderResults({ status: 'error' });

    expect(screen.getByRole('alert').textContent).toContain('admin.system.loadError');
    expect(screen.getByRole('button', { name: 'admin.system.usage.retry' })).toBeTruthy();
  });

  it('asks the action for the window it was given', async () => {
    await renderResults({ status: 'error' });

    expect(getAdminAiTaskSummary).toHaveBeenCalledWith({ days: 7 });
  });

  it('shows the calls, rates, latencies and last-used time of each row', async () => {
    await renderResults({ status: 'ok', summary });

    expect(screen.getByRole('table', { name: 'admin.system.usage.tableCaption' })).toBeTruthy();
    expect(screen.getAllByText('admin.system.ai.providers.groq').length).toBeGreaterThan(0);
    expect(screen.getAllByText('openai/gpt-oss-120b').length).toBeGreaterThan(0);
    expect(screen.getAllByText('admin.system.usage.percentValue(91.7)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('admin.system.usage.latencyValue(850)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('admin.system.usage.latencyValue(1200)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('2026-12-23 10:05').length).toBeGreaterThan(0);
  });

  it('says there are no calls and keeps the table when the window is empty', async () => {
    await renderResults({ status: 'ok', summary: emptySummary });

    expect(screen.getByRole('status').textContent).toContain('admin.system.usage.empty');
    expect(screen.getByRole('table', { name: 'admin.system.usage.tableCaption' })).toBeTruthy();
    expect(screen.getAllByText('admin.system.usage.noCalls').length).toBeGreaterThan(0);
  });

  it('shows a dash with a screen-reader note when a latency is missing', async () => {
    const noLatency: TAiTaskUsageSummary = {
      ...summary,
      tasks: [{ ...chatGroup, usage: [{ ...usageRow, latencyP50Ms: null, latencyP95Ms: null }] }],
    };

    await renderResults({ status: 'ok', summary: noLatency });

    expect(screen.getAllByText('admin.system.usage.noLatency').length).toBeGreaterThan(0);
  });
});
