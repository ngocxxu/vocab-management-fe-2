// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EXAM_GENERATION_MAX_WAIT_MS } from '@/utils/exam-job-result';
import { useExamData } from './useExamData';

const { getExam, getExamJobStatus, socketHookMock } = vi.hoisted(() => ({
  getExam: vi.fn(),
  getExamJobStatus: vi.fn(),
  socketHookMock: vi.fn((): { socket: unknown; isConnected: boolean } => ({ socket: null, isConnected: false })),
}));

vi.mock('@/actions', () => ({ getExam, getExamJobStatus }));
vi.mock('@/hooks/useSocket', () => ({ useSocket: socketHookMock }));
vi.mock('@/libs/Logger', () => ({ logger: { warn: vi.fn(), error: vi.fn() } }));

const WAITING_EXAM = { questionAnswers: [], jobId: 'job-1', questionType: 'MULTIPLE_CHOICE' };
const QUESTION = { correctAnswer: 'chair', type: 'textSource', content: 'Q', options: [] };

const renderExam = () => renderHook(() => useExamData({ trainerId: 'trainer-1', autoLoad: true }));

/** Lets the first getExam call and the first status poll finish. */
const flush = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
};

describe('useExamData generation wait', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    getExam.mockReset().mockResolvedValue(WAITING_EXAM);
    getExamJobStatus.mockReset().mockResolvedValue({ status: 'generating' });
    socketHookMock.mockReturnValue({ socket: null, isConnected: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps generating after 60 seconds instead of failing', async () => {
    // Arrange
    const { result } = renderExam();
    await flush();

    // Act
    await act(async () => {
      await vi.advanceTimersByTimeAsync(61_000);
    });

    // Assert
    expect(result.current.generationStatus).toBe('generating');
    expect(result.current.isError).toBe(false);
  });

  it('completes when the job finishes after more than 60 seconds', async () => {
    // Arrange: the job answers "generating" for about 65 seconds, then completes
    let polls = 0;
    getExamJobStatus.mockImplementation(async () => {
      polls += 1;
      return polls < 14 ? { status: 'generating' } : { status: 'completed', data: { questions: [QUESTION] } };
    });
    const { result } = renderExam();
    await flush();

    // Act
    await act(async () => {
      await vi.advanceTimersByTimeAsync(70_000);
    });

    // Assert
    expect(result.current.generationStatus).toBe('completed');
    expect(result.current.examData?.questionAnswers).toHaveLength(1);
  });

  it('stays completed when the auto-load effect runs again right after a cache hit', () => {
    // Arrange: start() saved these questions before it opened the exam page
    localStorage.setItem('exam_data_trainer-1', JSON.stringify({ name: 'Trainer', setCountTime: 0, questionAnswers: [QUESTION], questionType: 'MULTIPLE_CHOICE' }));
    socketHookMock.mockReturnValue({ socket: { id: 'first' }, isConnected: false });
    const { result, rerender } = renderHook(() => useExamData({ trainerId: 'trainer-1', autoLoad: true }));
    expect(result.current.generationStatus).toBe('completed');

    // Act: a new socket object makes loadExamData change, so the auto-load effect runs again before the first load has cleared its promise.
    // StrictMode does the same re-run in development.
    socketHookMock.mockReturnValue({ socket: { id: 'second' }, isConnected: false });
    rerender();

    // Assert: the page must not fall back to "generating"
    expect(result.current.generationStatus).toBe('completed');
    expect(getExam).not.toHaveBeenCalled();
    socketHookMock.mockReturnValue({ socket: null, isConnected: false });
  });

  it('fails at once when the server has no questions and no job, instead of waiting', async () => {
    // Arrange: a flip card trainer with no words returns an empty list and no job
    getExam.mockResolvedValue({ questionAnswers: [], questionType: 'FLIP_CARD' });
    const { result } = renderExam();

    // Act
    await flush();

    // Assert
    expect(result.current.generationStatus).toBe('failed');
    expect(result.current.error).toBe('This trainer has no questions to show. Check that it has words.');
    expect(getExamJobStatus).not.toHaveBeenCalled();
  });

  it('fails at once when the server says the job is unknown', async () => {
    // Arrange
    getExamJobStatus.mockResolvedValue({ status: 'unknown' });
    const { result } = renderExam();

    // Act
    await flush();

    // Assert
    expect(result.current.generationStatus).toBe('failed');
    expect(result.current.error).toBe('The question job was not found. Go back and start the exam again.');
  });

  it('gives up only after the generation max wait, with a message to check later', async () => {
    // Arrange
    const { result } = renderExam();
    await flush();

    // Act
    await act(async () => {
      await vi.advanceTimersByTimeAsync(EXAM_GENERATION_MAX_WAIT_MS - 1_000);
    });
    const beforeLimit = result.current.isError;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2_000);
    });

    // Assert
    expect(beforeLimit).toBe(false);
    expect(result.current.generationStatus).toBe('failed');
    expect(result.current.error).toBe('Generating the questions is still not finished. Reload the page later to check.');
  });
});
