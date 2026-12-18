// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EQuestionType, ETrainerMode } from '@/enum/vocab-trainer';
import type { TVocabTrainer } from '@/types/vocab-trainer';
import FsrsTrainerActions, { TrainerStatsButton } from './FsrsTrainerActions';

vi.mock('./ExamLauncher', () => ({ default: () => <span>review-launcher</span> }));

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string) =>
    [...namespace.split('.'), ...key.split('.')].reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages) as string;
  return { useTranslations: translate };
});

const STATS_HREF = '/vocab-trainer/trainer-1/stats';

const makeTrainer = (overrides: Partial<TVocabTrainer> = {}): TVocabTrainer => ({
  id: 'trainer-1',
  name: 'Trainer',
  mode: ETrainerMode.FSRS,
  questionType: EQuestionType.TRANSLATION_AUDIO,
  fsrsEndsAt: '2999-01-01T00:00:00.000Z',
  ...overrides,
} as TVocabTrainer);

describe('trainer stats button', () => {
  afterEach(() => {
    cleanup();
  });

  it('links the card stats icon to the trainer stats page', () => {
    // Arrange
    const trainer = makeTrainer();

    // Act
    render(<TrainerStatsButton trainer={trainer} variant="card" />);

    // Assert
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe(STATS_HREF);
  });

  it('hides the stats link in FsrsTrainerActions when showStats is false', () => {
    // Arrange
    const trainer = makeTrainer();

    // Act
    render(<FsrsTrainerActions trainer={trainer} onExtend={vi.fn()} onStartNewCycle={vi.fn()} showStats={false} />);

    // Assert
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('review-launcher')).toBeTruthy();
  });

  it('keeps the stats link in FsrsTrainerActions by default (desktop table)', () => {
    // Arrange
    const trainer = makeTrainer();

    // Act
    render(<FsrsTrainerActions trainer={trainer} onExtend={vi.fn()} onStartNewCycle={vi.fn()} />);

    // Assert
    expect(screen.getByRole('link').getAttribute('href')).toBe(STATS_HREF);
  });
});
