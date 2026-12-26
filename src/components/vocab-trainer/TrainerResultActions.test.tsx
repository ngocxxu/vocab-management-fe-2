// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import type { TVocabTrainer } from '@/types/vocab-trainer';
import { TrainerPreviewButton, TrainerRegradeButton } from './TrainerResultActions';

vi.mock('next/navigation', () => ({ useRouter: vi.fn(() => ({ push: vi.fn(), refresh: vi.fn() })) }));
vi.mock('@/actions/vocab-trainers', () => ({ regradeVocabTrainerExam: vi.fn() }));
vi.mock('@/libs/Logger', () => ({ logger: { warn: vi.fn() } }));

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string) =>
    [...namespace.split('.'), ...key.split('.')].reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages) as string;
  return { useTranslations: translate };
});

const PREVIEW_LABEL = 'View result';
const REGRADE_LABEL = 'Retry grading';
const FAILED_LABEL = 'Grading failed';

const makeTrainer = (overrides: Partial<TVocabTrainer>): TVocabTrainer => ({
  id: 'trainer-1',
  name: 'Trainer',
  mode: ETrainerMode.CLASSIC,
  questionType: EQuestionType.TRANSLATION_AUDIO,
  gradingStatus: null,
  regradeCount: 0,
  ...overrides,
} as TVocabTrainer);

describe('trainer result parts', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the regrade badge and button only when grading failed', () => {
    // Arrange
    const trainer = makeTrainer({ gradingStatus: 'grading_failed', questionType: EQuestionType.FILL_IN_THE_BLANK });

    // Act
    render(<TrainerRegradeButton trainer={trainer} />);

    // Assert
    expect(screen.getByText(FAILED_LABEL)).toBeTruthy();
    expect(screen.getByRole('button', { name: REGRADE_LABEL })).toBeTruthy();
  });

  it('renders no regrade button for a graded or pending trainer', () => {
    // Arrange
    const graded = makeTrainer({ gradingStatus: 'graded' });
    const pending = makeTrainer({ gradingStatus: 'grading' });

    // Act
    const { container: gradedDom } = render(<TrainerRegradeButton trainer={graded} />);
    const { container: pendingDom } = render(<TrainerRegradeButton trainer={pending} />);

    // Assert
    expect(gradedDom.innerHTML).toBe('');
    expect(pendingDom.innerHTML).toBe('');
  });

  it('shows the preview button only when grading is done and a saved result exists', () => {
    // Arrange
    const trainer = makeTrainer({ gradingStatus: 'graded', questionType: EQuestionType.TRANSLATION_AUDIO });

    // Act
    render(<TrainerPreviewButton trainer={trainer} />);

    // Assert
    expect(screen.getByRole('button', { name: PREVIEW_LABEL })).toBeTruthy();
    expect(screen.queryByRole('button', { name: REGRADE_LABEL })).toBeNull();
  });

  it('hides the preview button when grading has not finished', () => {
    // Arrange
    const trainer = makeTrainer({ gradingStatus: 'grading', questionType: EQuestionType.TRANSLATION_AUDIO });

    // Act
    const { container } = render(<TrainerPreviewButton trainer={trainer} />);

    // Assert
    expect(container.innerHTML).toBe('');
  });

  it('hides the preview button for a question type with no saved result', () => {
    // Arrange
    const trainer = makeTrainer({ gradingStatus: 'graded', questionType: EQuestionType.MULTIPLE_CHOICE });

    // Act
    const { container } = render(<TrainerPreviewButton trainer={trainer} />);

    // Assert
    expect(container.innerHTML).toBe('');
  });

  it('renders nothing for FSRS trainers', () => {
    // Arrange
    const trainer = makeTrainer({ mode: ETrainerMode.FSRS, gradingStatus: 'grading_failed', questionType: EQuestionType.FILL_IN_THE_BLANK });

    // Act
    const { container: previewDom } = render(<TrainerPreviewButton trainer={trainer} />);
    const { container: regradeDom } = render(<TrainerRegradeButton trainer={trainer} />);

    // Assert
    expect(previewDom.innerHTML).toBe('');
    expect(regradeDom.innerHTML).toBe('');
  });
});
