import type { TAiSettings } from '@/types/admin';
import { describe, expect, it } from 'vitest';
import { isRoutingDirty, planRoutingSave, toEnvDefaultDrafts, toRoutingDrafts } from './ai-routing';

const emptySettings: TAiSettings = {
  'ai.provider': null,
  'ai.model': null,
  'ai.chat.provider': null,
  'ai.chat.model': null,
  'ai.audio.provider': null,
  'ai.audio.model': null,
};

const stored: TAiSettings = {
  ...emptySettings,
  'ai.provider': 'openrouter',
  'ai.model': 'nvidia/nemotron',
  'ai.audio.provider': 'groq',
  'ai.audio.model': 'whisper-large-v3-turbo',
};

const storedGrading = { provider: 'openrouter', model: 'openai/gpt-oss-120b' } as const;

describe('toRoutingDrafts', () => {
  it('starts each row from the stored values', () => {
    const drafts = toRoutingDrafts(stored, storedGrading);

    expect(drafts.default).toEqual({ provider: 'openrouter', model: 'nvidia/nemotron' });
    expect(drafts.chat).toEqual({ provider: '', model: '' });
    expect(drafts.audio).toEqual({ provider: 'groq', model: 'whisper-large-v3-turbo' });
    expect(drafts.grading).toEqual({ provider: 'openrouter', model: 'openai/gpt-oss-120b' });
  });
});

describe('planRoutingSave', () => {
  it('writes nothing when the drafts match the stored values', () => {
    const plan = planRoutingSave(toRoutingDrafts(stored, storedGrading), stored, storedGrading);

    expect(plan.settings).toEqual([]);
    expect(plan.grading).toBeUndefined();
    expect(plan.isInvalid).toBe(false);
    expect(isRoutingDirty(plan)).toBe(false);
  });

  it('writes only the changed setting key', () => {
    const drafts = toRoutingDrafts(stored, storedGrading);
    drafts.chat = { provider: 'groq', model: '' };

    const plan = planRoutingSave(drafts, stored, storedGrading);

    expect(plan.settings).toEqual([{ key: 'ai.chat.provider', value: 'groq' }]);
    expect(isRoutingDirty(plan)).toBe(true);
  });

  it('resets a setting to null when its draft is cleared', () => {
    const drafts = toRoutingDrafts(stored, storedGrading);
    drafts.default = { provider: '', model: '' };

    const plan = planRoutingSave(drafts, stored, storedGrading);

    expect(plan.settings).toEqual([
      { key: 'ai.provider', value: null },
      { key: 'ai.model', value: null },
    ]);
  });

  it('treats a blank model in a draft as the env default', () => {
    const drafts = toRoutingDrafts(stored, storedGrading);
    drafts.default = { provider: 'openrouter', model: '   ' };

    const plan = planRoutingSave(drafts, stored, storedGrading);

    expect(plan.settings).toEqual([{ key: 'ai.model', value: null }]);
  });

  it('writes a complete grading override when it changed', () => {
    const drafts = toRoutingDrafts(stored, storedGrading);
    drafts.grading = { provider: 'groq', model: 'openai/gpt-oss-120b' };

    const plan = planRoutingSave(drafts, stored, storedGrading);

    expect(plan.grading).toEqual({ provider: 'groq', model: 'openai/gpt-oss-120b' });
    expect(plan.isInvalid).toBe(false);
  });

  it('resets grading to null when both grading fields are cleared', () => {
    const drafts = toRoutingDrafts(stored, storedGrading);
    drafts.grading = { provider: '', model: '' };

    const plan = planRoutingSave(drafts, stored, storedGrading);

    expect(plan.grading).toBeNull();
  });

  it('marks grading invalid when only one field is set, and writes nothing for it', () => {
    const drafts = toRoutingDrafts(stored, storedGrading);
    drafts.grading = { provider: 'groq', model: '' };

    const plan = planRoutingSave(drafts, stored, storedGrading);

    expect(plan.isInvalid).toBe(true);
    expect(plan.grading).toBeUndefined();
  });

  it('clears every row for Reset all, and writes the resets', () => {
    const plan = planRoutingSave(toEnvDefaultDrafts(), stored, storedGrading);

    expect(plan.settings.map(change => change.key)).toEqual(['ai.provider', 'ai.model', 'ai.audio.provider', 'ai.audio.model']);
    expect(plan.grading).toBeNull();
  });

  it('does not write grading when it was empty and stays empty', () => {
    const plan = planRoutingSave(toEnvDefaultDrafts(), emptySettings, null);

    expect(plan.grading).toBeUndefined();
    expect(plan.settings).toEqual([]);
  });
});
