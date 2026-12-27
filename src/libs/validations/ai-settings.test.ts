import { describe, expect, it } from 'vitest';
import { AI_MODEL_MAX_LENGTH, aiGradingOverrideInputSchema, aiModelCatalogInputSchema, aiSettingInputSchema, aiTaskSummarySchema, aiTaskUsageInputSchema, parseAiGradingOverride } from './ai-settings';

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

const usageSummary = {
  days: 7,
  since: '2026-12-16T10:00:00.000Z',
  tasks: [
    {
      task: 'chat',
      kind: 'chat',
      configured: { provider: 'groq', model: 'openai/gpt-oss-120b' },
      effective: { provider: 'groq', model: 'openai/gpt-oss-120b', source: 'task' },
      usage: [usageRow],
    },
    { task: 'subject-suggestion', kind: 'text', configured: null, effective: null, usage: [] },
  ],
  embeddings: [
    {
      task: 'vocab-search-embedding',
      usage: [{ ...usageRow, provider: 'gemini', model: 'text-embedding-004', successRate: null, latencyP50Ms: null, latencyP95Ms: null }],
    },
  ],
};

describe('aiGradingOverrideInputSchema', () => {
  it('accepts a full provider and model', () => {
    expect(aiGradingOverrideInputSchema.parse({ provider: 'openrouter', model: 'openai/gpt-oss-120b' })).toEqual({ provider: 'openrouter', model: 'openai/gpt-oss-120b' });
  });

  it('accepts null, which resets the grading keys', () => {
    expect(aiGradingOverrideInputSchema.parse(null)).toBeNull();
  });

  it('rejects a blank model', () => {
    expect(aiGradingOverrideInputSchema.safeParse({ provider: 'openrouter', model: '   ' }).success).toBe(false);
  });

  it('rejects a provider outside the allowed list', () => {
    expect(aiGradingOverrideInputSchema.safeParse({ provider: 'OpenAI', model: 'gpt-4o' }).success).toBe(false);
  });
});

describe('parseAiGradingOverride', () => {
  it('reads a stored full override', () => {
    expect(parseAiGradingOverride({ provider: 'groq', model: 'openai/gpt-oss-120b' })).toEqual({ provider: 'groq', model: 'openai/gpt-oss-120b' });
  });

  it('reads a stored value that is not an object as null', () => {
    expect(parseAiGradingOverride('openrouter')).toBeNull();
    expect(parseAiGradingOverride(undefined)).toBeNull();
  });

  it('reads an object with a missing model as null', () => {
    expect(parseAiGradingOverride({ provider: 'groq' })).toBeNull();
  });
});

describe('aiSettingInputSchema', () => {
  it('accepts an allowed provider for a provider key', () => {
    const result = aiSettingInputSchema.safeParse({ key: 'ai.chat.provider', value: 'groq' });

    expect(result.success && result.data).toEqual({ key: 'ai.chat.provider', value: 'groq' });
  });

  it('accepts cloudflare for a provider key', () => {
    const result = aiSettingInputSchema.safeParse({ key: 'ai.audio.provider', value: 'cloudflare' });

    expect(result.success && result.data).toEqual({ key: 'ai.audio.provider', value: 'cloudflare' });
  });

  it('rejects a provider outside the list the BE accepts', () => {
    expect(aiSettingInputSchema.safeParse({ key: 'ai.chat.provider', value: 'OpenAI' }).success).toBe(false);
  });

  it('accepts the default provider and model keys', () => {
    expect(aiSettingInputSchema.safeParse({ key: 'ai.provider', value: 'cloudflare' }).success).toBe(true);
    expect(aiSettingInputSchema.safeParse({ key: 'ai.model', value: '@cf/qwen/qwen3-30b-a3b-fp8' }).success).toBe(true);
  });

  it('treats a null provider as a reset to the env default', () => {
    const result = aiSettingInputSchema.safeParse({ key: 'ai.chat.provider', value: null });

    expect(result.success && result.data).toEqual({ key: 'ai.chat.provider', value: null });
  });

  it('trims a model name', () => {
    const result = aiSettingInputSchema.safeParse({ key: 'ai.audio.model', value: '  deepgram/nova-3  ' });

    expect(result.success && result.data).toEqual({ key: 'ai.audio.model', value: 'deepgram/nova-3' });
  });

  it('treats a blank model as a reset to the env default', () => {
    const result = aiSettingInputSchema.safeParse({ key: 'ai.chat.model', value: '   ' });

    expect(result.success && result.data).toEqual({ key: 'ai.chat.model', value: null });
  });

  it('accepts a model name at the length limit and rejects one past it', () => {
    const atLimit = 'm'.repeat(AI_MODEL_MAX_LENGTH);
    const pastLimit = 'm'.repeat(AI_MODEL_MAX_LENGTH + 1);

    expect(aiSettingInputSchema.safeParse({ key: 'ai.chat.model', value: atLimit }).success).toBe(true);
    expect(aiSettingInputSchema.safeParse({ key: 'ai.chat.model', value: pastLimit }).success).toBe(false);
  });

  it('rejects a key outside the AI settings', () => {
    expect(aiSettingInputSchema.safeParse({ key: 'ai.embedding.model', value: 'text-embedding-004' }).success).toBe(false);
  });

  it('rejects a model name sent to a provider key', () => {
    expect(aiSettingInputSchema.safeParse({ key: 'ai.chat.provider', value: 'gpt-4o' }).success).toBe(false);
  });
});

describe('aiModelCatalogInputSchema', () => {
  it('accepts a catalog provider and kind', () => {
    expect(aiModelCatalogInputSchema.safeParse({ provider: 'cloudflare', kind: 'audio' }).success).toBe(true);
  });

  it('rejects a provider the BE does not list', () => {
    expect(aiModelCatalogInputSchema.safeParse({ provider: 'unlisted-provider', kind: 'text' }).success).toBe(false);
  });

  it('rejects an unknown kind', () => {
    expect(aiModelCatalogInputSchema.safeParse({ provider: 'groq', kind: 'image' }).success).toBe(false);
  });
});

describe('aiTaskUsageInputSchema', () => {
  it.each([1, 7, 30])('accepts a window of %i days', (days) => {
    expect(aiTaskUsageInputSchema.safeParse({ days }).success).toBe(true);
  });

  it.each([0, 31, 7.5, Number.NaN])('rejects a window of %s days', (days) => {
    expect(aiTaskUsageInputSchema.safeParse({ days }).success).toBe(false);
  });
});

describe('aiTaskSummarySchema', () => {
  it('accepts the summary the BE sends, with null rates, latencies and configuration', () => {
    const result = aiTaskSummarySchema.safeParse(usageSummary);

    expect(result.success).toBe(true);
    expect(result.success && result.data.tasks[1]).toEqual(usageSummary.tasks[1]);
  });

  it('rejects a task name outside the AI task list', () => {
    const reply = { ...usageSummary, tasks: [{ ...usageSummary.tasks[0], task: 'unknown-task' }] };

    expect(aiTaskSummarySchema.safeParse(reply).success).toBe(false);
  });

  it('rejects an override that names a provider the BE does not route to', () => {
    const reply = { ...usageSummary, tasks: [{ ...usageSummary.tasks[0], configured: { provider: 'openai', model: 'gpt-4o' } }] };

    expect(aiTaskSummarySchema.safeParse(reply).success).toBe(false);
  });

  it('rejects a success rate above 1', () => {
    const reply = { ...usageSummary, tasks: [{ ...usageSummary.tasks[0], usage: [{ ...usageRow, successRate: 1.2 }] }] };

    expect(aiTaskSummarySchema.safeParse(reply).success).toBe(false);
  });

  it('rejects a last-used time that is not an ISO instant', () => {
    const reply = { ...usageSummary, tasks: [{ ...usageSummary.tasks[0], usage: [{ ...usageRow, lastUsedAt: '2026-12-23' }] }] };

    expect(aiTaskSummarySchema.safeParse(reply).success).toBe(false);
  });

  it('rejects a count sent as text', () => {
    const reply = { ...usageSummary, tasks: [{ ...usageSummary.tasks[0], usage: [{ ...usageRow, calls: '12' }] }] };

    expect(aiTaskSummarySchema.safeParse(reply).success).toBe(false);
  });

  it('rejects a reply without the embedding list', () => {
    const { embeddings: _embeddings, ...reply } = usageSummary;

    expect(aiTaskSummarySchema.safeParse(reply).success).toBe(false);
  });
});
