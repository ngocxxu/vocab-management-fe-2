// @vitest-environment jsdom
import type { TVocabTrainer, VocabTrainerListProps } from '@/types/vocab-trainer';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getReviewSummary } from '@/actions/vocab-trainers';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import { markExamCooldownNow } from '@/utils/exam-cooldown';
import VocabTrainerList from './VocabTrainerList';

// Resolve keys against the real English strings, as ExamResults.test.tsx does.
// The alert uses t.rich for <strong> tags; the test only needs the plain text.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (key: string, values: Record<string, string | number> = {}) => {
    const raw = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    const text = typeof raw === 'string' ? raw : key;
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name] ?? `{${name}}`));
  };
  const rich = (key: string, values: Record<string, string | number | ((chunks: string) => unknown)> = {}) => {
    const plain = Object.fromEntries(Object.entries(values).filter(([, value]) => typeof value !== 'function')) as Record<string, string | number>;
    return translate(key, plain).replace(/<\/?\w+>/g, '');
  };
  // One translator object, so the list's memoized callbacks keep their identity.
  const t = Object.assign(translate, { rich });
  const translator = () => t;
  const locale = () => 'en';
  return { useTranslations: translator, useLocale: locale };
});

// One router and one search-params object: the list reads them on every render.
vi.mock('next/navigation', () => {
  const router = { push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() };
  const searchParams = new URLSearchParams();
  const routerStub = () => router;
  const searchParamsStub = () => searchParams;
  return { useRouter: routerStub, useSearchParams: searchParamsStub };
});

// Loading the server API module reads a server-only env var. jsdom counts as the client, so that read throws.
// The list test never calls these modules, so the actions barrel and the one file the hooks import are stubbed.
vi.mock('@/actions', () => ({}));
vi.mock('@/actions/language-folders', () => ({}));

vi.mock('@/actions/vocab-trainers', () => ({
  getReviewSummary: vi.fn(async () => ({ overdue: 0, dueToday: 1, newAvailable: 2 })),
  createVocabTrainer: vi.fn(),
  deleteVocabTrainer: vi.fn(),
  deleteVocabTrainersBulk: vi.fn(),
  updateFsrsSettings: vi.fn(),
  updateVocabTrainer: vi.fn(),
}));

vi.mock('@/actions/srs-settings', () => ({
  getSrsSettings: vi.fn(async () => ({
    defaults: { desiredRetention: 0.9, directions: [], questionType: 'FLIP_CARD', reminderEnabled: false },
    timezone: null,
  })),
}));

vi.mock('@/actions/statistics', () => ({
  getProblematicVocabIdsForPractice: vi.fn(),
}));

const makeTrainer = (id: string) => ({
  id,
  name: `Trainer ${id}`,
  status: 'PENDING',
  questionType: EQuestionType.MULTIPLE_CHOICE,
  mode: ETrainerMode.FSRS,
  fsrsEndsAt: null,
  vocabAssignments: [],
}) as unknown as TVocabTrainer;

const renderList = () => {
  const items = [makeTrainer('trainer-1'), makeTrainer('trainer-2')];
  const initialData = { items, totalItems: items.length, totalPages: 1, currentPage: 1 } as unknown as VocabTrainerListProps['initialData'];
  return render(<VocabTrainerList initialData={initialData} />);
};

describe('vocab trainer list during the exam cooldown', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(getReviewSummary).mockClear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('requests one review summary per FSRS row on load', async () => {
    // Arrange
    renderList();

    // Act
    await act(async () => {});

    // Assert
    expect(vi.mocked(getReviewSummary).mock.calls.length).toBe(2);
  });

  it('does not request the review summary again while the countdown ticks', async () => {
    // Arrange
    markExamCooldownNow();
    renderList();
    await act(async () => {});
    const requestsBeforeTicks = vi.mocked(getReviewSummary).mock.calls.length;

    // Act: three separate one-second ticks, as in the browser (each tick is its own render)
    for (let tick = 0; tick < 3; tick += 1) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }

    // Assert
    expect(vi.mocked(getReviewSummary).mock.calls.length).toBe(requestsBeforeTicks);
  });
});
