// @vitest-environment jsdom
import type { ComponentProps, ReactNode } from 'react';
import { Fragment } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EQuestionType } from '@/enum/vocab-trainer';
import enMessages from '@/locales/en.json';
import viMessages from '@/locales/vi.json';
import { ClassicSummaryCard } from './ClassicSummaryCard';

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const lookup = (path: string): string => path.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages) as string;
  const fill = (text: string, values?: Record<string, unknown>): string => text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values?.[name] ?? `{${name}}`));
  const translate = (namespace: string) => {
    const t = (key: string, values?: Record<string, string | number>) => fill(lookup(`${namespace}.${key}`), values);
    // The rich form runs the hl callback on each highlighted part, so the test sees the real markup of the count.
    t.rich = (key: string, values: Record<string, string | number | ((chunks: string) => ReactNode)> = {}) => {
      const { hl, ...plain } = values;

      return fill(lookup(`${namespace}.${key}`), plain).split(/(<hl>.*?<\/hl>)/g).map((part) => {
        const match = /^<hl>(.*)<\/hl>$/.exec(part);
        if (match && typeof hl === 'function') {
          return <Fragment key={part}>{hl(match[1] ?? '')}</Fragment>;
        }

        return part;
      });
    };
    return t;
  };
  return { useTranslations: translate, useLocale: vi.fn(() => 'en') };
});

type TSummary = ComponentProps<typeof ClassicSummaryCard>['summary'];

function renderCard(summary: TSummary) {
  return render(<ClassicSummaryCard summary={summary} />);
}

describe('classicSummaryCard', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders nothing when no exam is due', () => {
    const { container } = renderCard({ classicDueCount: 0, classicDueTrainer: null });

    expect(container.innerHTML).toBe('');
  });

  it('reads a missing count as zero and renders nothing', () => {
    const { container } = renderCard({});

    expect(container.innerHTML).toBe('');
  });

  it('renders nothing when the count is not a whole number', () => {
    const { container } = renderCard({ classicDueCount: 1.5, classicDueTrainer: null });

    expect(container.innerHTML).toBe('');
  });

  it('sets the due count apart as a highlighted number', () => {
    renderCard({ classicDueCount: 2, classicDueTrainer: null });

    expect(screen.getByText('2').className).toContain('text-3xl');
  });

  it('shows the title and the due count for one due trainer', () => {
    const { container } = renderCard({
      classicDueCount: 1,
      classicDueTrainer: { trainerId: 'trainer-1', questionType: EQuestionType.FLIP_CARD },
    });

    expect(screen.getByText('Classic exam')).toBeTruthy();
    expect(container.textContent).toContain('1 due');
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('links one due trainer straight to its flip-card exam', () => {
    renderCard({
      classicDueCount: 1,
      classicDueTrainer: { trainerId: 'trainer-1', questionType: EQuestionType.FLIP_CARD },
    });

    const link = screen.getByRole('link', { name: 'Start exam' });
    expect(link.getAttribute('href')).toBe('/vocab-trainer/trainer-1/exam/flip-card');
  });

  it.each([
    [EQuestionType.MULTIPLE_CHOICE, '/vocab-trainer/trainer-2/exam/multiple-choice'],
    [EQuestionType.TRANSLATION_AUDIO, '/vocab-trainer/trainer-2/exam/translation-audio'],
    [EQuestionType.FILL_IN_THE_BLANK, '/vocab-trainer/trainer-2/exam/fill-in-blank'],
    [EQuestionType.FILL_IN_BLANK_CHOICE, '/vocab-trainer/trainer-2/exam/fill-in-blank-choice'],
  ])('uses the question type %s to pick the exam page', (questionType, expectedHref) => {
    renderCard({
      classicDueCount: 1,
      classicDueTrainer: { trainerId: 'trainer-2', questionType },
    });

    const link = screen.getByRole('link', { name: 'Start exam' });
    expect(link.getAttribute('href')).toBe(expectedHref);
  });

  it('links two or more due trainers to the trainer list', () => {
    const { container } = renderCard({ classicDueCount: 2, classicDueTrainer: null });

    const link = screen.getByRole('link', { name: 'Open trainers' });
    expect(link.getAttribute('href')).toBe('/vocab-trainer');
    expect(screen.queryByRole('link', { name: 'Start exam' })).toBeNull();
    expect(container.textContent).toContain('2 due');
  });

  it('ignores a trainer when more than one is due and uses the trainer list', () => {
    renderCard({
      classicDueCount: 3,
      classicDueTrainer: { trainerId: 'trainer-1', questionType: EQuestionType.FLIP_CARD },
    });

    const link = screen.getByRole('link', { name: 'Open trainers' });
    expect(link.getAttribute('href')).toBe('/vocab-trainer');
  });

  it('reads a missing trainer as null and falls back to the trainer list', () => {
    renderCard({ classicDueCount: 1 });

    const link = screen.getByRole('link', { name: 'Open trainers' });
    expect(link.getAttribute('href')).toBe('/vocab-trainer');
  });
});

describe('classic copy', () => {
  it('has the same dashboard.classic keys in English and Vietnamese', () => {
    const englishKeys = Object.keys(enMessages.dashboard.classic).sort();
    const vietnameseKeys = Object.keys(viMessages.dashboard.classic).sort();

    expect(englishKeys).toEqual(['dueCount', 'openTrainers', 'startExam', 'title']);
    expect(vietnameseKeys).toEqual(englishKeys);
  });

  it('keeps the count placeholder in the due line in both languages', () => {
    expect(enMessages.dashboard.classic.dueCount).toContain('{count}');
    expect(viMessages.dashboard.classic.dueCount).toContain('{count}');
  });
});
