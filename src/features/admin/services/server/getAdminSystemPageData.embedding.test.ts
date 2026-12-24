import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readEmbeddingStatus } from './getAdminSystemPageData';

const configApi = vi.hoisted(() => ({ getEmbedding: vi.fn() }));
const logger = vi.hoisted(() => ({ error: vi.fn(), warn: vi.fn(), info: vi.fn() }));

vi.mock('@/utils/server-api', () => ({ configApi, cacheApi: {} }));
vi.mock('@/libs/Logger', () => ({ logger }));

const MODEL = { key: 'gemini-embedding-001-768', provider: 'gemini', model: 'gemini-embedding-001', dimensions: 768 };
const STATUS = { serving: MODEL, target: MODEL, isBuilding: false, progress: null, models: [MODEL] };

describe('readEmbeddingStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns ok with the status the BE sent', async () => {
    configApi.getEmbedding.mockResolvedValue(STATUS);

    await expect(readEmbeddingStatus()).resolves.toEqual({ status: 'ok', embedding: STATUS });
  });

  it('returns error for a reply that does not match, so the page still loads', async () => {
    configApi.getEmbedding.mockResolvedValue({ target: 'nope' });

    await expect(readEmbeddingStatus()).resolves.toEqual({ status: 'error' });
  });

  it('returns error and logs when the request fails', async () => {
    configApi.getEmbedding.mockRejectedValue(new Error('relation does not exist'));

    await expect(readEmbeddingStatus()).resolves.toEqual({ status: 'error' });
    expect(logger.error).toHaveBeenCalledWith('Failed to load embedding status:', expect.objectContaining({ error: expect.any(Error) }));
  });
});
