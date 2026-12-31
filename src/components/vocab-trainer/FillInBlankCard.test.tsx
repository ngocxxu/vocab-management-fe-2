// @vitest-environment jsdom
import type { TQuestion } from '@/types/vocab-trainer';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FillInBlankCard from './FillInBlankCard';

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string) =>
    [...namespace.split('.'), ...key.split('.')].reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages) as string;
  return { useTranslations: translate };
});

const renderCard = (type: TQuestion['type']) =>
  render(
    <FillInBlankCard
      question={{ content: 'What is the translation of "apple" in vi?', type }}
      selectedAnswer={null}
      onAnswerSelect={vi.fn()}
      handleKeyDown={vi.fn()}
    />,
  );

describe('fillInBlankCard direction label', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows Word → Meaning for a textSource question', () => {
    renderCard('textSource');

    expect(screen.getByText('Word → Meaning')).toBeTruthy();
  });

  it('shows Meaning → Word for a textTarget question', () => {
    renderCard('textTarget');

    expect(screen.getByText('Meaning → Word')).toBeTruthy();
  });

  it('shows no direction label when the question has no direction type', () => {
    renderCard('FILL_IN_THE_BLANK' as TQuestion['type']);

    expect(screen.queryByText('Word → Meaning')).toBeNull();
    expect(screen.queryByText('Meaning → Word')).toBeNull();
  });
});
