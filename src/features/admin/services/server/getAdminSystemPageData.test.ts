import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BackendRequestError } from '@/utils/backend-request-error';
import { readAiSettings } from './getAdminSystemPageData';

const configApi = vi.hoisted(() => ({ getSystems: vi.fn() }));

vi.mock('@/utils/server-api', () => ({ configApi, cacheApi: {} }));

// Stored values as the BE returns them. The expected results below are these literals, not recomputed.
const STORED = {
  'ai.provider': 'cloudflare',
  'ai.model': '@cf/qwen/qwen3-30b-a3b-fp8',
  'ai.chat.provider': 'groq',
  'ai.chat.model': 'gemini-2.0-flash-lite',
  'ai.audio.provider': 'omniroute',
  'ai.audio.model': 'deepgram/nova-3',
} as const;

describe('readAiSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reads all six keys in one call and returns each stored value', async () => {
    configApi.getSystems.mockResolvedValue({ ...STORED });

    const settings = await readAiSettings();

    expect(configApi.getSystems).toHaveBeenCalledTimes(1);
    expect(settings).toEqual({
      'ai.provider': 'cloudflare',
      'ai.model': '@cf/qwen/qwen3-30b-a3b-fp8',
      'ai.chat.provider': 'groq',
      'ai.chat.model': 'gemini-2.0-flash-lite',
      'ai.audio.provider': 'omniroute',
      'ai.audio.model': 'deepgram/nova-3',
    });
  });

  it('reads a key the BE does not have as unset, so the env default applies', async () => {
    configApi.getSystems.mockResolvedValue({ 'ai.provider': null, 'ai.model': null, 'ai.chat.provider': null, 'ai.chat.model': null, 'ai.audio.provider': null, 'ai.audio.model': null });

    const settings = await readAiSettings();

    expect(settings).toEqual({
      'ai.provider': null,
      'ai.model': null,
      'ai.chat.provider': null,
      'ai.chat.model': null,
      'ai.audio.provider': null,
      'ai.audio.model': null,
    });
  });

  it('rethrows a failed request', async () => {
    configApi.getSystems.mockRejectedValue(new BackendRequestError('Internal Server Error', 500, {}));

    await expect(readAiSettings()).rejects.toThrow('Internal Server Error');
  });

  it('reads a stored value that is not a string as unset', async () => {
    configApi.getSystems.mockResolvedValue({ 'ai.chat.model': 42 });

    const settings = await readAiSettings();

    expect(settings['ai.chat.model']).toBeNull();
  });
});
