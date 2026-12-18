// @vitest-environment jsdom
import type { TopProblematicVocab, TProblematicLanguage } from '@/types/statistics';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProblematicVocabsTable } from './ProblematicVocabsTable';

// Echo the key back, so tests assert on keys rather than English copy. vi.hoisted keeps it above the hoisted vi.mock.
const { translator } = vi.hoisted(() => ({
  translator: () => (key: string) => key,
}));

vi.mock('next-intl', () => ({
  useTranslations: translator,
}));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

const languages: TProblematicLanguage[] = [
  { sourceLanguageCode: 'en', sourceLanguageName: 'English', criticalCount: 1, warningCount: 0, total: 2 },
];

// Placeholder words only. No real data.
const itemsByLang: Record<string, TopProblematicVocab[]> = {
  en: [
    {
      vocabId: 'v1',
      vocab: { textSource: 'alpha', textTargets: [] } as unknown as TopProblematicVocab['vocab'],
      incorrectCount: 3,
      masteryScore: 0.2,
      correctCount: 1,
      errorRate: 0.75,
      healthStatus: 'CRITICAL',
    },
    {
      vocabId: 'v2',
      vocab: { textSource: 'beta', textTargets: [] } as unknown as TopProblematicVocab['vocab'],
      incorrectCount: 1,
      masteryScore: 0.6,
      correctCount: 1,
      errorRate: 0.5,
      healthStatus: 'WARNING',
    },
  ],
};

describe('problematic vocabs table', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the table and the phone card list, one entry per word', () => {
    // Arrange
    const { container } = render(<ProblematicVocabsTable languages={languages} itemsByLang={itemsByLang} />);

    // Act
    const table = container.querySelector('table');
    const cardList = container.querySelector('.md\\:hidden');

    // Assert
    expect(table).not.toBeNull();
    expect(table?.parentElement?.className).toBe('hidden overflow-x-auto md:block');
    expect(cardList).not.toBeNull();
    expect(within(table as HTMLElement).getAllByRole('row')).toHaveLength(3);
    expect(within(cardList as HTMLElement).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getAllByText('alpha')).toHaveLength(2);
  });

  it('shows the error rate as a percentage on each card', () => {
    // Arrange
    const { container } = render(<ProblematicVocabsTable languages={languages} itemsByLang={itemsByLang} />);

    // Act
    const cards = within(container.querySelector('.md\\:hidden') as HTMLElement).getAllByRole('listitem');

    // Assert
    expect(cards[0]?.textContent).toContain('75%');
    expect(cards[1]?.textContent).toContain('50%');
  });
});
