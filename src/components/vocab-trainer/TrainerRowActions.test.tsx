// @vitest-environment jsdom
import type { TTrainerQueue, TVocabTrainer } from '@/types/vocab-trainer';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getExam } from '@/actions';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import { TrainerRowActions } from './TrainerRowActions';

// Resolve keys against the real English strings, as the other trainer tests do.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (key: string, values: Record<string, string | number> = {}) => {
    const raw = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    const text = typeof raw === 'string' ? raw : key;
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name] ?? `{${name}}`));
  };
  // Some components ask for a namespace ('trainer.launcher'), others use full keys. Both resolve here.
  const translator = (namespace?: string) => (key: string, values?: Record<string, string | number>) =>
    translate(namespace ? `${namespace}.${key}` : key, values);
  return { useTranslations: translator };
});

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

vi.mock('@/actions', () => ({ getExam: vi.fn() }));
vi.mock('@/actions/vocab-trainers', () => ({
  cancelExamJob: vi.fn(async () => ({ outcome: 'running' })),
  deleteVocabTrainer: vi.fn(async () => ({})),
}));
vi.mock('@/libs/Logger', () => ({ logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const makeTrainer = (overrides: Partial<TVocabTrainer> = {}, queue: TTrainerQueue | null = null): TVocabTrainer => ({
  id: 't1',
  name: 'Trainer',
  status: 'PENDING',
  mode: ETrainerMode.CLASSIC,
  questionType: EQuestionType.MULTIPLE_CHOICE,
  gradingStatus: null,
  queue,
  reminderRepeat: 0,
  reminderMaxRepeat: 3,
  ...overrides,
}) as unknown as TVocabTrainer;

const renderRow = (trainer: TVocabTrainer) => render(
  <TrainerRowActions trainer={trainer} onEdit={vi.fn()} onStartNewCycle={vi.fn()} />,
);

describe('trainer row actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('offers Start exam as the main button when the questions are ready', () => {
    renderRow(makeTrainer({}, { state: 'completed', estimateSeconds: null, progress: null, jobId: 'j1' } as TTrainerQueue));

    expect(screen.getByRole('button', { name: 'Start exam' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Create test' })).toBeNull();
  });

  it('offers Create test when the trainer has no job yet', () => {
    renderRow(makeTrainer());

    expect(screen.getByRole('button', { name: 'Create test' })).toBeTruthy();
  });

  it('shows Stopping with no Create test or Cancel button while a cancelled job is still running', () => {
    renderRow(makeTrainer({}, { state: 'stopping', estimateSeconds: null, progress: null, jobId: 'j1' } as TTrainerQueue));

    expect(screen.getByRole('status').textContent).toBe('Stopping…');
    expect(screen.queryByRole('button', { name: 'Create test' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Start exam' })).toBeNull();
  });

  it('offers Start exam at once for flip card, with no AI job', () => {
    renderRow(makeTrainer({ questionType: EQuestionType.FLIP_CARD }));

    expect(screen.getByRole('button', { name: 'Start exam' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Create test' })).toBeNull();
  });

  it('offers Start exam at once for fill in the blank, with no AI job', () => {
    renderRow(makeTrainer({ questionType: EQuestionType.FILL_IN_THE_BLANK }));

    expect(screen.getByRole('button', { name: 'Start exam' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Create test' })).toBeNull();
  });

  it('still offers Create test for fill in the blank choice, which uses an AI job', () => {
    renderRow(makeTrainer({ questionType: EQuestionType.FILL_IN_BLANK_CHOICE }));

    expect(screen.getByRole('button', { name: 'Create test' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Start exam' })).toBeNull();
  });

  it('offers Start exam when the backend says the saved questions are usable, with no queue', () => {
    renderRow(makeTrainer({ hasUsableQuestions: true }));

    expect(screen.getByRole('button', { name: 'Start exam' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Create test' })).toBeNull();
  });

  it('shows the Status column text, Creating…, and no main button while a job runs', () => {
    renderRow(makeTrainer({}, { state: 'running', estimateSeconds: null, progress: null, jobId: 'j1' } as TTrainerQueue));

    expect(screen.getByText('Creating…')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Create test' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Start exam' })).toBeNull();
  });

  it('shows Grading… in the main slot while the AI grades, the same words as the Status column', () => {
    renderRow(makeTrainer({ gradingStatus: 'grading' }, { state: 'running', estimateSeconds: null, progress: null, jobId: 'j1' } as TTrainerQueue));

    expect(screen.getByText('Grading…')).toBeTruthy();
    expect(screen.queryByText('Creating…')).toBeNull();
  });

  it('offers Retry when the question generation failed', () => {
    renderRow(makeTrainer({}, { state: 'failed', estimateSeconds: null, progress: null, jobId: 'j1' } as TTrainerQueue));

    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });

  it('offers Start exam as the main button for a running spaced repetition cycle, like classic', () => {
    renderRow(makeTrainer({ mode: ETrainerMode.FSRS, fsrsEndsAt: '2099-01-01T00:00:00.000Z' } as Partial<TVocabTrainer>));

    expect(screen.getByRole('button', { name: 'Start exam' })).toBeTruthy();
  });

  it('offers New cycle as the main button once the spaced repetition cycle has ended', () => {
    renderRow(makeTrainer({ mode: ETrainerMode.FSRS, fsrsEndsAt: '2000-01-01T00:00:00.000Z' } as Partial<TVocabTrainer>));

    expect(screen.getByRole('button', { name: 'New cycle' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Start exam' })).toBeNull();
  });

  it('retry asks the server to queue the questions again and then refreshes the list', async () => {
    vi.mocked(getExam).mockResolvedValueOnce({
      name: 'Trainer',
      setCountTime: 0,
      questionAnswers: [],
      questionType: EQuestionType.MULTIPLE_CHOICE,
      jobId: 'job-2',
    });
    renderRow(makeTrainer({}, { state: 'failed' }));

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(getExam).toHaveBeenCalledWith('t1'));
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
  });

  it('keeps the more-actions menu trigger on every row', () => {
    renderRow(makeTrainer());

    expect(screen.getByRole('button', { name: 'More actions for Trainer' })).toBeTruthy();
  });

  it('turns the Edit menu item off while the AI job is queued', () => {
    renderRow(makeTrainer({}, { state: 'queued', estimateSeconds: null, progress: null, jobId: 'j1' } as TTrainerQueue));

    fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions for Trainer' }), { button: 0, ctrlKey: false });

    expect(screen.getByRole('menuitem', { name: 'Edit' }).getAttribute('data-disabled')).not.toBeNull();
  });

  it('turns the Delete menu item off while grading, which allows no cancel', () => {
    renderRow(makeTrainer({ gradingStatus: 'grading' }, { state: 'running', estimateSeconds: null, progress: { done: 1, total: 4 }, jobId: 'j1' } as TTrainerQueue));

    fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions for Trainer' }), { button: 0, ctrlKey: false });

    expect(screen.getByRole('menuitem', { name: 'Delete' }).getAttribute('data-disabled')).not.toBeNull();
    expect(screen.queryByRole('menuitem', { name: 'Cancel' })).toBeNull();
  });

  it('shows the grading percent in the main slot once batch progress is known', () => {
    renderRow(makeTrainer({ gradingStatus: 'grading' }, { state: 'running', estimateSeconds: null, progress: { done: 1, total: 4 }, jobId: 'j1' } as TTrainerQueue));

    expect(screen.getByText('Grading 25%')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Start exam' })).toBeNull();
  });

  describe('graded result the learner has not opened yet', () => {
    it('offers View result first, with no Take again, for fill in the blank', () => {
      renderRow(makeTrainer({ questionType: EQuestionType.FILL_IN_THE_BLANK, gradingStatus: 'graded' }));

      expect(screen.getByRole('button', { name: 'View result' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Take again' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Start exam' })).toBeNull();
    });

    it('puts Start exam in the more menu while View result is the main button', () => {
      renderRow(makeTrainer({ questionType: EQuestionType.FILL_IN_THE_BLANK, gradingStatus: 'graded' }));

      fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions for Trainer' }), { button: 0, ctrlKey: false });

      expect(screen.getByRole('menuitem', { name: 'Start exam' })).toBeTruthy();
      expect(screen.queryByRole('menuitem', { name: 'View result' })).toBeNull();
    });

    it('offers View result first for translation audio too', () => {
      renderRow(makeTrainer({ questionType: EQuestionType.TRANSLATION_AUDIO, gradingStatus: 'graded' }));

      expect(screen.getByRole('button', { name: 'View result' })).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Create test' })).toBeNull();
    });

    it('opens the fill in the blank result page from View result', () => {
      renderRow(makeTrainer({ questionType: EQuestionType.FILL_IN_THE_BLANK, gradingStatus: 'graded' }));

      fireEvent.click(screen.getByRole('button', { name: 'View result' }));

      expect(router.push).toHaveBeenCalledWith('/vocab-trainer/t1/exam/fill-in-blank/result');
    });

    it('starts the exam from the more menu', async () => {
      renderRow(makeTrainer({ questionType: EQuestionType.FILL_IN_THE_BLANK, gradingStatus: 'graded' }));

      fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions for Trainer' }), { button: 0, ctrlKey: false });
      fireEvent.click(screen.getByRole('menuitem', { name: 'Start exam' }));

      await waitFor(() => expect(getExam).toHaveBeenCalledWith('t1'));
    });

    it('offers Start exam again once the learner has opened the graded result', () => {
      renderRow(makeTrainer({ questionType: EQuestionType.FILL_IN_THE_BLANK, gradingStatus: 'graded', isResultSeen: true }));

      expect(screen.queryByRole('button', { name: 'View result' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Take again' })).toBeNull();
      expect(screen.getByRole('button', { name: 'Start exam' })).toBeTruthy();
    });
  });
});
