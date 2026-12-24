import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAdminEmbeddingStatus, saveAdminEmbeddingTarget } from './admin-system';

const revalidatePath = vi.hoisted(() => vi.fn());
const requireAdmin = vi.hoisted(() => vi.fn());
const configApi = vi.hoisted(() => ({ getEmbedding: vi.fn(), setEmbedding: vi.fn() }));
const logger = vi.hoisted(() => ({ error: vi.fn(), warn: vi.fn(), info: vi.fn() }));

vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('@/libs/Logger', () => ({ logger }));
vi.mock('./auth', () => ({ requireAdmin }));
vi.mock('./utils', () => ({
  toActionError: vi.fn(async (_error: unknown, key: string) => new Error(key)),
  translateError: vi.fn(async (key: string) => key),
}));
vi.mock('@/utils/server-api', () => ({ configApi, cacheApi: {} }));

const MODEL = { key: 'gemini-embedding-001-768', provider: 'gemini', model: 'gemini-embedding-001', dimensions: 768 };
const STATUS = { serving: MODEL, target: MODEL, isBuilding: false, progress: null, models: [MODEL] };

describe('embedding model actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdmin.mockResolvedValue(undefined);
  });

  describe('getAdminEmbeddingStatus', () => {
    it('returns ok with the status when the reply matches the contract', async () => {
      configApi.getEmbedding.mockResolvedValue(STATUS);

      await expect(getAdminEmbeddingStatus()).resolves.toEqual({ status: 'ok', embedding: STATUS });
    });

    it('returns error and logs when the reply does not match', async () => {
      configApi.getEmbedding.mockResolvedValue({ serving: MODEL });

      await expect(getAdminEmbeddingStatus()).resolves.toEqual({ status: 'error' });
      expect(logger.error).toHaveBeenCalled();
    });

    it('returns error instead of throwing when the request fails', async () => {
      configApi.getEmbedding.mockRejectedValue(new Error('network down'));

      await expect(getAdminEmbeddingStatus()).resolves.toEqual({ status: 'error' });
      expect(logger.error).toHaveBeenCalledWith('Failed to load embedding status:', expect.objectContaining({ error: expect.any(Error) }));
    });
  });

  describe('saveAdminEmbeddingTarget', () => {
    it('sends the picked key and refreshes the system page', async () => {
      configApi.setEmbedding.mockResolvedValue({ status: 'ok' });

      await saveAdminEmbeddingTarget({ target: MODEL.key });

      expect(configApi.setEmbedding).toHaveBeenCalledWith(MODEL.key);
      expect(revalidatePath).toHaveBeenCalledWith('/admin/system');
    });

    it('rejects a blank key before calling the API', async () => {
      await expect(saveAdminEmbeddingTarget({ target: '  ' })).rejects.toThrow('adminInvalidInput');
      expect(configApi.setEmbedding).not.toHaveBeenCalled();
    });

    it('maps a failed save to the embedding error and does not refresh', async () => {
      configApi.setEmbedding.mockRejectedValue(new Error('conflict'));

      await expect(saveAdminEmbeddingTarget({ target: MODEL.key })).rejects.toThrow('adminSaveEmbedding');
      expect(revalidatePath).not.toHaveBeenCalled();
    });
  });
});
