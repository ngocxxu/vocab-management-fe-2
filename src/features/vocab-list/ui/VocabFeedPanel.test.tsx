// @vitest-environment jsdom
import type { ComponentProps } from 'react';
import type { TVocab } from '@/types/vocab-list';
import type { TRelatedWordItem } from '@/types/vocab-related-word';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import VocabFeedPanel from './VocabFeedPanel';

const { readSpeech, readRouter } = vi.hoisted(() => ({
  readSpeech: () => ({ speak: vi.fn(), cancel: vi.fn(), voices: [] }),
  readRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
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

const relatedWord: TRelatedWordItem = {
  id: 'related-1',
  linkedVocabId: null,
  freeText: 'ciao',
  word: 'ciao',
  isSynonym: false,
  isAntonym: false,
  isRelated: true,
};

const vocab: TVocab = {
  id: 'vocab-1',
  sourceLanguageCode: 'en',
  targetLanguageCode: 'vi',
  textSource: 'hello',
  relatedWords: [relatedWord],
  textTargets: [{
    id: 'target-1',
    vocabId: 'vocab-1',
    wordTypeId: null,
    textTarget: 'xin chao',
    grammar: '',
    explanationSource: 'A greeting',
    explanationTarget: 'Loi chao',
    createdAt: '',
    updatedAt: '',
    wordType: null,
    vocabExamples: [{ source: 'hello there', target: 'xin chao ban' }],
    textTargetSubjects: [],
  }],
};

type TPanelProps = ComponentProps<typeof VocabFeedPanel>;

function renderPanel(overrides: Partial<TPanelProps> = {}) {
  const mocks = {
    onClose: vi.fn(),
    onSpeak: vi.fn(),
    onView: vi.fn(),
    onEdit: vi.fn(),
    onDeleteVocab: vi.fn().mockResolvedValue(undefined),
    onDeleteSuccess: vi.fn(),
    onAddFreeTextWord: vi.fn(),
  };
  const { unmount } = render(<VocabFeedPanel vocab={vocab} {...mocks} {...overrides} />);
  return { ...mocks, unmount };
}

describe('vocabFeedPanel', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the Text Source header and the translation card for the word', () => {
    renderPanel();

    const dialog = screen.getByRole('dialog', { name: 'Feed' });
    expect(within(dialog).getByRole('heading', { level: 3, name: 'hello' })).toBeTruthy();
    expect(within(dialog).getByRole('heading', { level: 4, name: 'xin chao' })).toBeTruthy();
    expect(within(dialog).getByText('A greeting')).toBeTruthy();
    expect(within(dialog).getByText('xin chao ban')).toBeTruthy();
  });

  it('gives the dialog a description for screen readers', () => {
    renderPanel();

    const dialog = screen.getByRole('dialog', { name: 'Feed' });
    const descriptionId = dialog.getAttribute('aria-describedby');
    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(descriptionId as string)?.textContent).toBe('Details for this vocab word.');
  });

  it('calls onClose when the close button is pressed', () => {
    const { onClose } = renderPanel();

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('speaks the word from the header', () => {
    const { onSpeak } = renderPanel();

    fireEvent.click(screen.getAllByRole('button', { name: 'Play pronunciation' })[0] as HTMLElement);

    expect(onSpeak).toHaveBeenCalledWith(vocab);
  });

  it('closes the panel first, then opens the word page once the panel is gone', async () => {
    const { onClose, onView, unmount } = renderPanel();

    fireEvent.click(screen.getByRole('button', { name: 'View vocabulary' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onView).not.toHaveBeenCalled();

    unmount();
    await waitFor(() => expect(onView).toHaveBeenCalledTimes(1));
    expect(onView.mock.calls[0]?.[0]).toBe(vocab);
  });

  it('closes the panel first, then starts the edit flow once the panel is gone', async () => {
    const { onClose, onEdit, unmount } = renderPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Edit vocabulary' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onEdit).not.toHaveBeenCalled();

    unmount();
    await waitFor(() => expect(onEdit).toHaveBeenCalledTimes(1));
    expect(onEdit.mock.calls[0]?.[0]).toBe(vocab);
  });

  it('closes the panel first, then opens the add dialog once the panel is gone', async () => {
    const { onClose, onAddFreeTextWord, unmount } = renderPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Add “ciao” to your list' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onAddFreeTextWord).not.toHaveBeenCalled();

    unmount();
    await waitFor(() => expect(onAddFreeTextWord).toHaveBeenCalledWith('ciao'));
  });

  it('returns focus to the Open icon for this word by id when it closes, even if the icon never had focus', async () => {
    // Safari does not focus a button on click, and a refresh with ?openFeed= opens the panel with no icon focused.
    const openIcon = document.createElement('button');
    openIcon.id = 'open-feed-vocab-1';
    document.body.appendChild(openIcon);

    const { unmount } = renderPanel();
    unmount();

    await waitFor(() => expect(document.activeElement).toBe(openIcon));
    openIcon.remove();
  });

  it('closes the panel when the delete is blocked by a conflict, so the conflict dialog does not stack on it', async () => {
    const onDeleteVocab = vi.fn().mockResolvedValue(false);
    const { onClose, onDeleteSuccess } = renderPanel({ onDeleteVocab });

    fireEvent.click(screen.getByRole('button', { name: 'Delete vocabulary item' }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(onDeleteVocab).toHaveBeenCalledWith('vocab-1');
    expect(onDeleteSuccess).not.toHaveBeenCalled();
  });

  it('closes the panel and reports success after a confirmed delete', async () => {
    const { onClose, onDeleteVocab, onDeleteSuccess } = renderPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Delete vocabulary item' }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(onDeleteSuccess).toHaveBeenCalledTimes(1));
    expect(onDeleteVocab).toHaveBeenCalledWith('vocab-1');
    expect(onClose).toHaveBeenCalled();
  });

  it('shows one message when the word has no translations', () => {
    renderPanel({ vocab: { ...vocab, textTargets: [] } });

    expect(screen.getByText('No translations yet.')).toBeTruthy();
    expect(screen.queryByRole('heading', { level: 4 })).toBeNull();
  });
});
