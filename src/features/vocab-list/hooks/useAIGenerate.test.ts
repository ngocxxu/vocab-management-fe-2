// @vitest-environment jsdom
import type { TGeneratedResult } from './useAIGenerate';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateTextTargetContent } from '@/actions/vocabs';
import { useSocket } from '@/hooks/useSocket';
import { SOCKET_EVENTS } from '@/utils/socket-config';
import { applyGeneratedResult, useAIGenerate } from './useAIGenerate';

vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/actions/vocabs', () => ({ generateTextTargetContent: vi.fn() }));
vi.mock('@/hooks/useSocket', () => ({ useSocket: vi.fn() }));
vi.mock('./useTextTargetCooldown', () => ({
  useTextTargetCooldown: () => ({ isCooldownActive: false, cooldownRemaining: 0, markUsed: vi.fn() }),
}));

const result = {
  textTarget: 'bơi',
  wordTypeId: 'verb',
  explanationSource: 'to move through water',
  explanationTarget: 'di chuyển trong nước',
  vocabExamples: [{ source: 'She can swim.', target: 'Cô ấy biết bơi.' }],
} as TGeneratedResult;

type TListener = (data: unknown) => void;

// A tiny stand-in for the socket: tests can fire events on demand.
function createFakeSocket() {
  const listeners = new Map<string, Set<TListener>>();
  return {
    on: (event: string, listener: TListener) => {
      listeners.set(event, (listeners.get(event) ?? new Set()).add(listener));
    },
    off: (event: string, listener: TListener) => {
      listeners.get(event)?.delete(listener);
    },
    emit: (event: string, data: unknown) => {
      listeners.get(event)?.forEach(listener => listener(data));
    },
  };
}

function setup(initialTargetIndex: number, onResult?: (r: TGeneratedResult, i: number) => void) {
  const socket = createFakeSocket();
  vi.mocked(useSocket).mockReturnValue({ socket, isConnected: true } as never);
  const hook = renderHook(
    ({ targetIndex }: { targetIndex: number }) => useAIGenerate({
      textSource: 'pig',
      sourceLanguageCode: 'en',
      targetLanguageCode: 'vi',
      targetIndex,
      hasExamples: false,
      onInputChange: vi.fn(),
      onExampleChange: vi.fn(),
      onAddExample: vi.fn(),
      onResult,
    }),
    { initialProps: { targetIndex: initialTargetIndex } },
  );
  return { socket, hook };
}

describe('applyGeneratedResult', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes the four text fields to the given target', () => {
    const onInputChange = vi.fn();
    applyGeneratedResult(result, 2, {
      hasExamples: true,
      onInputChange,
      onExampleChange: vi.fn(),
      onAddExample: vi.fn(),
    });

    expect(onInputChange).toHaveBeenCalledWith('textTarget', 'bơi', 2);
    expect(onInputChange).toHaveBeenCalledWith('wordTypeId', 'verb', 2);
    expect(onInputChange).toHaveBeenCalledWith('explanationSource', 'to move through water', 2);
    expect(onInputChange).toHaveBeenCalledWith('explanationTarget', 'di chuyển trong nước', 2);
  });

  it('overwrites the first example when the target already has examples', () => {
    const onExampleChange = vi.fn();
    const onAddExample = vi.fn();
    applyGeneratedResult(result, 0, {
      hasExamples: true,
      onInputChange: vi.fn(),
      onExampleChange,
      onAddExample,
    });

    expect(onAddExample).not.toHaveBeenCalled();
    expect(onExampleChange).toHaveBeenCalledWith(0, 'source', 'She can swim.', 0);
    expect(onExampleChange).toHaveBeenCalledWith(0, 'target', 'Cô ấy biết bơi.', 0);
  });

  it('adds an example first, then fills it, when the target has none', () => {
    vi.useFakeTimers();
    const onExampleChange = vi.fn();
    const onAddExample = vi.fn();
    applyGeneratedResult(result, 1, {
      hasExamples: false,
      onInputChange: vi.fn(),
      onExampleChange,
      onAddExample,
    });

    expect(onAddExample).toHaveBeenCalledWith(1);
    expect(onExampleChange).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(onExampleChange).toHaveBeenCalledWith(0, 'source', 'She can swim.', 1);
    expect(onExampleChange).toHaveBeenCalledWith(0, 'target', 'Cô ấy biết bơi.', 1);
  });
});

describe('useAIGenerate', () => {
  const EVENT = SOCKET_EVENTS.VOCAB_GENERATE_TEXT_TARGET_RESULT;

  beforeEach(() => {
    vi.mocked(generateTextTargetContent).mockReset();
  });

  it('gives the result to the target that was active when the user clicked', async () => {
    const onResult = vi.fn();
    vi.mocked(generateTextTargetContent).mockResolvedValue({ jobId: 'job-1' } as never);
    const { socket, hook } = setup(1, onResult);

    await act(async () => {
      await hook.result.current.handleGenerateAI();
    });
    // The user switches to target 0 while the job is running.
    hook.rerender({ targetIndex: 0 });
    act(() => {
      socket.emit(EVENT, { jobId: 'job-1', result });
    });

    expect(onResult).toHaveBeenCalledWith(result, 1);
  });

  it('ignores a result after cancel', async () => {
    const onResult = vi.fn();
    vi.mocked(generateTextTargetContent).mockResolvedValue({ jobId: 'job-2' } as never);
    const { socket, hook } = setup(0, onResult);

    await act(async () => {
      await hook.result.current.handleGenerateAI();
    });
    act(() => {
      hook.result.current.cancel();
    });
    act(() => {
      socket.emit(EVENT, { jobId: 'job-2', result });
    });

    expect(onResult).not.toHaveBeenCalled();
    expect(hook.result.current.isGenerating).toBe(false);
  });

  it('keeps a result that arrives before the HTTP response gives the job id', async () => {
    const onResult = vi.fn();
    const { socket, hook } = setup(0, onResult);
    vi.mocked(generateTextTargetContent).mockImplementation(async () => {
      socket.emit(EVENT, { jobId: 'job-3', result });
      return { jobId: 'job-3' } as never;
    });

    await act(async () => {
      await hook.result.current.handleGenerateAI();
    });

    expect(onResult).toHaveBeenCalledWith(result, 0);
  });

  it('ignores results for other jobs', async () => {
    const onResult = vi.fn();
    vi.mocked(generateTextTargetContent).mockResolvedValue({ jobId: 'job-4' } as never);
    const { socket, hook } = setup(0, onResult);

    await act(async () => {
      await hook.result.current.handleGenerateAI();
    });
    act(() => {
      socket.emit(EVENT, { jobId: 'other-job', result });
    });

    expect(onResult).not.toHaveBeenCalled();
    expect(hook.result.current.isGenerating).toBe(true);
  });
});
