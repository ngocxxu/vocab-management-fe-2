// @vitest-environment jsdom
import type { TTrainerQueue, TVocabTrainer } from '@/types/vocab-trainer';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cancelExamJob } from '@/actions/vocab-trainers';
import { getExam } from '@/actions';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import TrainerStatusCell from './TrainerStatusCell';

// Resolve keys against the real English strings, as the list test does.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (key: string, values: Record<string, string | number> = {}) => {
    const raw = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    const text = typeof raw === 'string' ? raw : key;
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name] ?? `{${name}}`));
  };
  // The cell asks for a namespace ('trainer.job'), and the badge uses full keys. Both resolve here.
  const translator = (namespace?: string) => (key: string, values?: Record<string, string | number>) =>
    translate(namespace ? `${namespace}.${key}` : key, values);
  return { useTranslations: translator };
});

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

vi.mock('@/actions', () => ({ getExam: vi.fn() }));
vi.mock('@/actions/vocab-trainers', () => ({ cancelExamJob: vi.fn(async () => ({ outcome: 'running' })) }));
vi.mock('@/libs/Logger', () => ({ logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const makeTrainer = (overrides: Partial<TVocabTrainer> = {}): TVocabTrainer => ({
  id: 't1',
  name: 'Trainer',
  status: 'PENDING',
  mode: ETrainerMode.CLASSIC,
  questionType: EQuestionType.MULTIPLE_CHOICE,
  gradingStatus: null,
  queue: null,
  reminderRepeat: 0,
  reminderMaxRepeat: 3,
  ...overrides,
}) as unknown as TVocabTrainer;

const withQueue = (queue: TTrainerQueue, gradingStatus: TVocabTrainer['gradingStatus'] = null) =>
  makeTrainer({ queue, gradingStatus });

describe('trainer status cell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows the normal badge for a graded row, with no second result button (the eye icon opens the result)', () => {
    render(<TrainerStatusCell trainer={makeTrainer({ gradingStatus: 'graded', status: 'PENDING' })} />);

    expect(screen.getByText('Pending')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'View results' })).toBeNull();
  });

  it('shows the normal pass badge when no job is active', () => {
    render(<TrainerStatusCell trainer={makeTrainer()} />);

    expect(screen.getByText('Pending')).toBeTruthy();
  });

  it('shows the estimate for a queued row, never a queue position', () => {
    render(<TrainerStatusCell trainer={withQueue({ state: 'queued', estimateSeconds: 150, jobId: 'j1' })} />);

    expect(screen.getByText('Queued · about 3 min')).toBeTruthy();
    expect(screen.queryByText(/position/i)).toBeNull();
    expect(screen.queryByText(/#\d/)).toBeNull();
  });

  it('shows Creating before the first batch, and the percent from the server progress', () => {
    const { rerender } = render(<TrainerStatusCell trainer={withQueue({ state: 'running', jobId: 'j1' })} />);
    expect(screen.getByText('Creating…')).toBeTruthy();

    rerender(<TrainerStatusCell trainer={withQueue({ state: 'running', progress: { done: 2, total: 4 }, jobId: 'j1' })} />);
    expect(screen.getByText('Generating 50%')).toBeTruthy();
  });

  it('shows Grading with no Cancel button, because grading is not cancellable here', () => {
    render(<TrainerStatusCell trainer={withQueue({ state: 'running', jobId: 'j1' }, 'grading')} />);

    expect(screen.getByText('Grading…')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancel question creation for Trainer' })).toBeNull();
  });

  it('cancels a queued job by its id and then reloads the list', async () => {
    render(<TrainerStatusCell trainer={withQueue({ state: 'queued', estimateSeconds: 60, jobId: 'j1' })} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel question creation for Trainer' }));

    await waitFor(() => expect(cancelExamJob).toHaveBeenCalledWith('t1', 'j1'));
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
  });

  it('shows Stopping with no Cancel button while a cancelled job is still running', () => {
    render(<TrainerStatusCell trainer={withQueue({ state: 'stopping', jobId: 'j1' })} />);

    expect(screen.getByText('Stopping…')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancel question creation for Trainer' })).toBeNull();
  });

  it('hides Cancel when the server sends no job id', () => {
    render(<TrainerStatusCell trainer={withQueue({ state: 'queued', estimateSeconds: 60 })} />);

    expect(screen.queryByRole('button', { name: 'Cancel question creation for Trainer' })).toBeNull();
  });

  it('offers Retry for a failed generation and starts it again', async () => {
    vi.mocked(getExam).mockResolvedValue({ name: 'Trainer', setCountTime: 900, questionAnswers: [], questionType: EQuestionType.MULTIPLE_CHOICE });
    render(<TrainerStatusCell trainer={withQueue({ state: 'failed' })} />);

    expect(screen.getByText('Failed')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(getExam).toHaveBeenCalledWith('t1'));
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
  });
});
