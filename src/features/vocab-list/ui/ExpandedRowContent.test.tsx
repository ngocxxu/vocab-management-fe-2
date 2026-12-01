// @vitest-environment jsdom
import type { TVocab } from '@/types/vocab-list';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExpandedRowContent, { VocabFeedBody } from './ExpandedRowContent';

const { readSpeech, readRouter } = vi.hoisted(() => ({
  readSpeech: () => ({ speak: vi.fn(), cancel: vi.fn(), voices: [] }),
  readRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock('react-speech-kit', () => ({ useSpeechSynthesis: readSpeech }));
vi.mock('@/actions/text-targets', () => ({ deleteTextTarget: vi.fn(), updateTextTarget: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: readRouter }));

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string, values: Record<string, string | number> = {}) => {
    const path = `${namespace}.${key}`;
    const found = path.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    const text = typeof found === 'string' ? found : path;
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name] ?? `{${name}}`));
  };
  return { useTranslations: translate };
});

function makeTarget(id: string, textTarget: string) {
  return {
    id,
    vocabId: 'vocab-1',
    wordTypeId: null,
    textTarget,
    grammar: '',
    explanationSource: '',
    explanationTarget: '',
    createdAt: '',
    updatedAt: '',
    wordType: null,
    vocabExamples: [],
    textTargetSubjects: [],
  };
}

const oneTarget: TVocab = {
  id: 'vocab-1',
  sourceLanguageCode: 'en',
  targetLanguageCode: 'vi',
  textSource: 'hello',
  textTargets: [makeTarget('target-1', 'xin chao')],
};

const twoTargets: TVocab = {
  ...oneTarget,
  textTargets: [makeTarget('target-1', 'xin chao'), makeTarget('target-2', 'alo')],
};

describe('expandedRowContent', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the feed body without a table row when used on its own', () => {
    const { container } = render(<VocabFeedBody vocab={oneTarget} singleColumn />);

    expect(container.querySelector('tr')).toBeNull();
    expect(screen.getByText('xin chao')).toBeTruthy();
  });

  it('keeps the table row and full-width cell for the collapse table', () => {
    const { container } = render(
      <table>
        <tbody>
          <ExpandedRowContent vocab={oneTarget} columnsCount={3} />
        </tbody>
      </table>,
    );

    const row = container.querySelector('tbody > tr');
    const cell = row?.querySelector('td');
    expect(row?.className).toContain('bg-muted/20');
    expect(cell?.getAttribute('colspan')).toBe('3');
    expect(screen.getByText('xin chao')).toBeTruthy();
  });

  it('uses one column in the feed body even when the word has two translations', () => {
    const { container } = render(<VocabFeedBody vocab={twoTargets} singleColumn />);

    const grid = container.querySelector('div.grid.gap-4');
    expect(grid?.className).toContain('grid-cols-1');
    expect(grid?.className).not.toContain('md:grid-cols-2');
  });

  it('keeps the two-column grid for two translations in the collapse row', () => {
    const { container } = render(
      <table>
        <tbody>
          <ExpandedRowContent vocab={twoTargets} columnsCount={3} />
        </tbody>
      </table>,
    );

    const grid = container.querySelector('div.grid.gap-4');
    expect(grid?.className).toContain('md:grid-cols-2');
  });
});
