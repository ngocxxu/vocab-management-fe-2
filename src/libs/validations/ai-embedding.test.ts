import { describe, expect, it } from 'vitest';
import { aiEmbeddingTargetInputSchema, parseAdminEmbeddingStatus } from './ai-settings';

// The values are the BE registry entry as the BE returns it. The expectations below are these literals.
const MODEL = { key: 'gemini-embedding-001-768', provider: 'gemini', model: 'gemini-embedding-001', dimensions: 768 };
const IDLE = { serving: MODEL, target: MODEL, isBuilding: false, progress: null, models: [MODEL] };

describe('aiEmbeddingTargetInputSchema', () => {
  it('accepts a model key', () => {
    expect(aiEmbeddingTargetInputSchema.safeParse({ target: 'gemini-embedding-001-768' }).success).toBe(true);
  });

  it('rejects a blank key', () => {
    expect(aiEmbeddingTargetInputSchema.safeParse({ target: '   ' }).success).toBe(false);
  });

  it('rejects a missing key', () => {
    expect(aiEmbeddingTargetInputSchema.safeParse({}).success).toBe(false);
  });
});

describe('parseAdminEmbeddingStatus', () => {
  it('returns ok with the status when the reply matches the contract', () => {
    expect(parseAdminEmbeddingStatus(IDLE)).toEqual({ status: 'ok', embedding: IDLE });
  });

  it('accepts a building status with progress', () => {
    const building = { ...IDLE, isBuilding: true, progress: { total: 10, pending: 4, failing: 1 } };

    expect(parseAdminEmbeddingStatus(building)).toEqual({ status: 'ok', embedding: building });
  });

  it('returns error when a required field is missing', () => {
    expect(parseAdminEmbeddingStatus({ ...IDLE, models: undefined })).toEqual({ status: 'error' });
  });

  it('returns error when progress counts are negative', () => {
    const broken = { ...IDLE, isBuilding: true, progress: { total: 10, pending: -1, failing: 0 } };

    expect(parseAdminEmbeddingStatus(broken)).toEqual({ status: 'error' });
  });

  it('returns error for a reply that is not an object', () => {
    expect(parseAdminEmbeddingStatus(null)).toEqual({ status: 'error' });
  });
});
