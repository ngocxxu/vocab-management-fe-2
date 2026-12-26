// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { getExam } from '@/actions';
import { getExamUrl } from '@/constants/vocab-trainer';
import { EQuestionType } from '@/enum/vocab-trainer';
import ExamLauncher from './ExamLauncher';

// Resolve keys against the real English strings, inside the namespace the component asks for.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const lookup = (path: string) => {
    const raw = path.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    return typeof raw === 'string' ? raw : path;
  };
  const translator = (namespace?: string) => (key: string) => lookup(namespace ? `${namespace}.${key}` : key);
  return { useTranslations: translator };
});

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

vi.mock('@/actions', () => ({ getExam: vi.fn() }));
vi.mock('@/libs/Logger', () => ({ logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const TRAINER_ID = 't1';
const EXAM_CACHE_KEY = `exam_data_${TRAINER_ID}`;

describe('exam launcher', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('opens the exam when the questions already exist, and caches them for the exam page', async () => {
    const questions = [{ id: 'q1' }];
    vi.mocked(getExam).mockResolvedValue({ name: 'T', setCountTime: 900, questionAnswers: questions as never, questionType: EQuestionType.MULTIPLE_CHOICE });
    render(<ExamLauncher trainerId={TRAINER_ID} questionType={EQuestionType.MULTIPLE_CHOICE} />);

    fireEvent.click(screen.getByRole('button', { name: 'Start exam' }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith(getExamUrl(TRAINER_ID, EQuestionType.MULTIPLE_CHOICE)));
    expect(JSON.parse(localStorage.getItem(EXAM_CACHE_KEY) ?? 'null')?.questionAnswers).toEqual(questions);
  });

  it('stays on the list while the questions are being generated', async () => {
    vi.mocked(getExam).mockResolvedValue({ name: 'T', setCountTime: 900, questionAnswers: [], questionType: EQuestionType.MULTIPLE_CHOICE, jobId: 'j1' });
    render(<ExamLauncher trainerId={TRAINER_ID} questionType={EQuestionType.MULTIPLE_CHOICE} />);

    fireEvent.click(screen.getByRole('button', { name: 'Start exam' }));

    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
    expect(router.push).not.toHaveBeenCalled();
    expect(localStorage.getItem(EXAM_CACHE_KEY)).toBeNull();
  });

  it('is off while the trainer has a job, so a second click cannot start another one', () => {
    render(<ExamLauncher trainerId={TRAINER_ID} questionType={EQuestionType.MULTIPLE_CHOICE} busy />);

    const button = screen.getByRole('button', { name: 'Creating questions. Please wait.' });
    fireEvent.click(button);

    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(getExam).not.toHaveBeenCalled();
  });

  it('says the job is already running when the start re-attaches to the job the list shows', async () => {
    vi.mocked(getExam).mockResolvedValue({ name: 'T', setCountTime: 900, questionAnswers: [], questionType: EQuestionType.MULTIPLE_CHOICE, jobId: 'j1' });
    render(<ExamLauncher trainerId={TRAINER_ID} questionType={EQuestionType.MULTIPLE_CHOICE} activeJobId="j1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Start exam' }));

    await waitFor(() => expect(toast.info).toHaveBeenCalledWith('Questions are still being created. Check the list for progress.'));
  });
});
