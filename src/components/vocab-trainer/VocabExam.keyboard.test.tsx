// @vitest-environment jsdom
import type { TQuestionAPI } from '@/types/vocab-trainer';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import VocabExam from './VocabExam';

vi.mock('@/actions/vocab-trainers', () => ({ submitExam: vi.fn(), reloadVocabTrainer: vi.fn(), answerReminderPrompt: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string) =>
    [...namespace.split('.'), ...key.split('.')].reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages) as string;
  return { useTranslations: translate };
});

const OPTIONS = [
  { value: 'A', label: 'alpha' },
  { value: 'B', label: 'beta' },
  { value: 'C', label: 'gamma' },
  { value: 'D', label: 'delta' },
];

const examData = {
  id: 'trainer-1',
  name: 'Verbs',
  questionType: 'MULTIPLE_CHOICE',
  setCountTime: 900,
  questionAnswers: [
    { content: 'first word', correctAnswer: 'A', options: OPTIONS },
    { content: 'second word', correctAnswer: 'B', options: OPTIONS },
  ],
} as unknown as TQuestionAPI;

const renderExam = () => render(<VocabExam trainerId="trainer-1" examData={examData} />);
const isPicked = (label: string) => screen.getByRole('button', { name: new RegExp(label) }).getAttribute('aria-pressed') === 'true';
// Two switches exist (trainer card on desktop, top bar on phone); CSS shows one, so take the first.
const autoNextToggle = (): HTMLElement => {
  const [first] = screen.getAllByRole('switch', { name: /Auto-next/ });
  if (!first) {
    throw new Error('auto-next switch not found');
  }
  return first;
};

describe('vocabExam: keyboard and auto-next', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('keys 1-4 pick an option, and A-D pick nothing', () => {
    renderExam();

    fireEvent.keyDown(window, { key: 'a' });
    expect(isPicked('alpha')).toBe(false);

    fireEvent.keyDown(window, { key: '2' });
    expect(isPicked('beta')).toBe(true);
  });

  it('enter moves to the next question, and ctrl+enter moves back', () => {
    renderExam();

    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByRole('heading', { name: 'second word' })).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Enter', ctrlKey: true });
    expect(screen.getByRole('heading', { name: 'first word' })).toBeTruthy();
  });

  it('auto-next is off by default, so a pick stays on the same question', () => {
    renderExam();

    expect(autoNextToggle().getAttribute('aria-checked')).toBe('false');
    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByRole('heading', { name: 'first word' })).toBeTruthy();
  });

  it('auto-next on: the first pick moves on, and the setting is saved', () => {
    renderExam();

    fireEvent.click(autoNextToggle());
    expect(window.localStorage.getItem('vocab-exam-auto-next')).toBe('true');

    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByRole('heading', { name: 'second word' })).toBeTruthy();
  });

  it('auto-next on: re-picking an answered question also moves on', () => {
    renderExam();
    fireEvent.click(autoNextToggle());

    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: 'Enter', ctrlKey: true });
    fireEvent.keyDown(window, { key: '3' });

    expect(screen.getByRole('heading', { name: 'second word' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Enter', ctrlKey: true });
    expect(isPicked('gamma')).toBe(true);
  });
});
