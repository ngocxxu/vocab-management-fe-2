import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BackendRequestError } from '@/utils/backend-request-error';
import { clearAdminCaches, getAdminAiTaskSummary, listAdminAiModels, saveAdminAiRouting } from './admin-system';

const revalidatePath = vi.hoisted(() => vi.fn());
const requireAdmin = vi.hoisted(() => vi.fn());
const configApi = vi.hoisted(() => ({ setSystem: vi.fn(), deleteSystem: vi.fn(), listModels: vi.fn(), aiTaskSummary: vi.fn() }));
const cacheApi = vi.hoisted(() => ({ clear: vi.fn() }));
const logger = vi.hoisted(() => ({ error: vi.fn(), warn: vi.fn(), info: vi.fn() }));

vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('@/libs/Logger', () => ({ logger }));
vi.mock('./auth', () => ({ requireAdmin }));
vi.mock('./utils', () => ({
  toActionError: vi.fn(async (_error: unknown, key: string) => new Error(key)),
  translateError: vi.fn(async (key: string) => key),
}));
vi.mock('@/utils/server-api', () => ({ configApi, cacheApi }));

describe('admin system actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdmin.mockResolvedValue(undefined);
  });

  describe('saveAdminAiRouting', () => {
    const override = { provider: 'openrouter', model: 'openai/gpt-oss-120b' } as const;

    it('writes each changed setting and refreshes the system page', async () => {
      configApi.setSystem.mockResolvedValue({});

      await saveAdminAiRouting({ settings: [{ key: 'ai.chat.provider', value: 'groq' }, { key: 'ai.chat.model', value: 'llama-3.3' }] });

      expect(configApi.setSystem).toHaveBeenCalledWith('ai.chat.provider', 'groq');
      expect(configApi.setSystem).toHaveBeenCalledWith('ai.chat.model', 'llama-3.3');
      expect(configApi.setSystem).not.toHaveBeenCalledWith(expect.stringMatching(/^ai\.task\./), expect.anything());
      expect(revalidatePath).toHaveBeenCalledWith('/admin/system');
    });

    it('writes the same override to both grading keys', async () => {
      configApi.setSystem.mockResolvedValue({});

      await saveAdminAiRouting({ settings: [], grading: override });

      expect(configApi.setSystem).toHaveBeenCalledWith('ai.task.fill-in-blank-grading', override);
      expect(configApi.setSystem).toHaveBeenCalledWith('ai.task.translation-evaluation', override);
      expect(revalidatePath).toHaveBeenCalledWith('/admin/system');
    });

    it('leaves the grading keys alone when grading is not sent', async () => {
      configApi.setSystem.mockResolvedValue({});

      await saveAdminAiRouting({ settings: [{ key: 'ai.provider', value: 'openrouter' }] });

      expect(configApi.setSystem).toHaveBeenCalledTimes(1);
      expect(configApi.deleteSystem).not.toHaveBeenCalled();
    });

    it('deletes a setting when its value is a reset to the env default', async () => {
      configApi.deleteSystem.mockResolvedValue({ key: 'ai.chat.model' });

      await saveAdminAiRouting({ settings: [{ key: 'ai.chat.model', value: null }] });

      expect(configApi.deleteSystem).toHaveBeenCalledWith('ai.chat.model');
      expect(configApi.setSystem).not.toHaveBeenCalled();
      expect(revalidatePath).toHaveBeenCalledWith('/admin/system');
    });

    it('deletes both grading keys on reset', async () => {
      configApi.deleteSystem.mockResolvedValue({});

      await saveAdminAiRouting({ settings: [], grading: null });

      expect(configApi.deleteSystem).toHaveBeenCalledWith('ai.task.fill-in-blank-grading');
      expect(configApi.deleteSystem).toHaveBeenCalledWith('ai.task.translation-evaluation');
      expect(configApi.setSystem).not.toHaveBeenCalled();
    });

    it('counts a reset of a key that is already gone as a success', async () => {
      configApi.deleteSystem.mockRejectedValue(new BackendRequestError('Not Found', 404, {}));

      await expect(saveAdminAiRouting({ settings: [{ key: 'ai.audio.model', value: null }] })).resolves.toBeUndefined();

      expect(revalidatePath).toHaveBeenCalledWith('/admin/system');
    });

    it('rejects a provider outside the allowed list before calling the API', async () => {
      await expect(saveAdminAiRouting({ settings: [{ key: 'ai.audio.provider', value: 'OpenAI' }] })).rejects.toThrow('adminInvalidInput');

      expect(configApi.setSystem).not.toHaveBeenCalled();
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('rejects a grading override with a provider outside the allowed list', async () => {
      await expect(saveAdminAiRouting({ settings: [], grading: { provider: 'OpenAI' as never, model: 'gpt-4o' } })).rejects.toThrow('adminInvalidInput');

      expect(configApi.setSystem).not.toHaveBeenCalled();
    });

    it('does not refresh when the API refuses a write', async () => {
      configApi.setSystem.mockRejectedValue(new Error('AI provider must be one of'));

      await expect(saveAdminAiRouting({ settings: [{ key: 'ai.chat.provider', value: 'groq' }] })).rejects.toThrow('adminSaveAiSetting');

      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('checks the admin role before anything else', async () => {
      requireAdmin.mockRejectedValue(new Error('Forbidden'));

      await expect(saveAdminAiRouting({ settings: [{ key: 'ai.chat.provider', value: 'groq' }] })).rejects.toThrow('Forbidden');

      expect(configApi.setSystem).not.toHaveBeenCalled();
    });
  });

  describe('listAdminAiModels', () => {
    it('returns the catalog the BE reports for the provider and kind', async () => {
      const catalog = { provider: 'groq', kind: 'text', models: [{ id: 'openai/gpt-oss-120b', name: 'openai/gpt-oss-120b' }], degraded: false };
      configApi.listModels.mockResolvedValue(catalog);

      await expect(listAdminAiModels({ provider: 'groq', kind: 'text' })).resolves.toEqual(catalog);

      expect(configApi.listModels).toHaveBeenCalledWith('groq', 'text');
    });

    it('rejects an unlisted provider before calling the API', async () => {
      const input = { provider: 'unlisted-provider', kind: 'text' } as unknown as Parameters<typeof listAdminAiModels>[0];

      await expect(listAdminAiModels(input)).rejects.toThrow('adminInvalidInput');

      expect(configApi.listModels).not.toHaveBeenCalled();
    });

    it('reports a failed fetch under its own message', async () => {
      configApi.listModels.mockRejectedValue(new Error('Bad gateway'));

      await expect(listAdminAiModels({ provider: 'groq', kind: 'text' })).rejects.toThrow('adminListAiModels');
    });

    it('checks the admin role before listing', async () => {
      requireAdmin.mockRejectedValue(new Error('Forbidden'));

      await expect(listAdminAiModels({ provider: 'groq', kind: 'text' })).rejects.toThrow('Forbidden');

      expect(configApi.listModels).not.toHaveBeenCalled();
    });
  });

  describe('getAdminAiTaskSummary', () => {
    const summary = { days: 7, since: '2026-12-16T10:00:00.000Z', tasks: [], embeddings: [] };

    it('returns the summary the BE sends after checking it against the contract', async () => {
      configApi.aiTaskSummary.mockResolvedValue(summary);

      await expect(getAdminAiTaskSummary({ days: 7 })).resolves.toEqual({ status: 'ok', summary });
      expect(configApi.aiTaskSummary).toHaveBeenCalledWith(7);
    });

    it('checks the admin role before anything else', async () => {
      requireAdmin.mockRejectedValue(new Error('Forbidden'));

      await expect(getAdminAiTaskSummary({ days: 7 })).rejects.toThrow('Forbidden');

      expect(configApi.aiTaskSummary).not.toHaveBeenCalled();
    });

    it.each([0, 31, 7.5])('refuses a window of %s days before calling the API', async (days) => {
      await expect(getAdminAiTaskSummary({ days })).resolves.toEqual({ status: 'error' });

      expect(configApi.aiTaskSummary).not.toHaveBeenCalled();
    });

    it('reports a rate limit as its own status and does not log it', async () => {
      configApi.aiTaskSummary.mockRejectedValue(new BackendRequestError('Too Many Requests', 429, {}));

      await expect(getAdminAiTaskSummary({ days: 7 })).resolves.toEqual({ status: 'rate-limited' });

      expect(logger.error).not.toHaveBeenCalled();
    });

    it('reports another failed call as an error and logs it once', async () => {
      configApi.aiTaskSummary.mockRejectedValue(new BackendRequestError('Internal Server Error', 500, {}));

      await expect(getAdminAiTaskSummary({ days: 7 })).resolves.toEqual({ status: 'error' });

      expect(logger.error).toHaveBeenCalledTimes(1);
    });

    it('reports a reply that does not match the contract as an error and logs it once', async () => {
      configApi.aiTaskSummary.mockResolvedValue({ days: 7, since: 'not a time', tasks: [] });

      await expect(getAdminAiTaskSummary({ days: 7 })).resolves.toEqual({ status: 'error' });

      expect(logger.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('clearAdminCaches', () => {
    it('clears the app caches and refreshes the system page', async () => {
      cacheApi.clear.mockResolvedValue({ message: 'All caches cleared successfully' });

      await clearAdminCaches();

      expect(cacheApi.clear).toHaveBeenCalledTimes(1);
      expect(revalidatePath).toHaveBeenCalledWith('/admin/system');
    });

    it('reports a failed clear under its own message', async () => {
      cacheApi.clear.mockRejectedValue(new Error('Redis unavailable'));

      await expect(clearAdminCaches()).rejects.toThrow('adminClearCache');

      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it('checks the admin role before clearing', async () => {
      requireAdmin.mockRejectedValue(new Error('Forbidden'));

      await expect(clearAdminCaches()).rejects.toThrow('Forbidden');

      expect(cacheApi.clear).not.toHaveBeenCalled();
    });
  });
});
