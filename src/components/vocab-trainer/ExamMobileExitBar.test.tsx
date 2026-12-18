// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ExamMobileExitBar from './ExamMobileExitBar';

const { routerPush } = vi.hoisted(() => ({ routerPush: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: vi.fn(() => ({ push: routerPush })) }));

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translate = (namespace: string) => (key: string) =>
    [...namespace.split('.'), ...key.split('.')].reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages) as string;
  return { useTranslations: translate };
});

describe('exam mobile exit bar', () => {
  beforeEach(() => {
    routerPush.mockClear();
  });

  afterEach(() => {
    cleanup();
  });

  it('leaves straight to the trainer list when no answer has been given', () => {
    // Arrange
    render(<ExamMobileExitBar hasProgress={false} />);

    // Act
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));

    // Assert
    expect(routerPush).toHaveBeenCalledWith('/vocab-trainer');
    expect(screen.queryByText('Leave this exam?')).toBeNull();
  });

  it('asks first when answers were given, and stays when the user keeps going', () => {
    // Arrange
    render(<ExamMobileExitBar hasProgress />);

    // Act
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    fireEvent.click(screen.getByRole('button', { name: 'Keep going' }));

    // Assert
    expect(routerPush).not.toHaveBeenCalled();
  });

  it('leaves to the trainer list after the user confirms', () => {
    // Arrange
    render(<ExamMobileExitBar hasProgress />);

    // Act
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));

    // Assert
    expect(routerPush).toHaveBeenCalledWith('/vocab-trainer');
  });
});
