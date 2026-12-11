// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { markExamCooldownNow } from '@/utils/exam-cooldown';
import ExamCooldownAlert from './ExamCooldownAlert';

// Same translator as the list test: real English strings, and t.rich returns plain text.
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
  const t = Object.assign(translate, { rich });
  const translator = () => t;
  const locale = () => 'en';
  return { useTranslations: translator, useLocale: locale };
});

describe('exam cooldown alert', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('shows the seconds left and counts down each second', () => {
    // Arrange
    markExamCooldownNow();
    const { container } = render(<ExamCooldownAlert />);
    expect(container.textContent).toContain('60s left');

    // Act
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // Assert
    expect(container.textContent).toContain('59s left');
  });

  it('renders nothing when there is no cooldown', () => {
    // Arrange
    const { container } = render(<ExamCooldownAlert />);

    // Assert
    expect(container.firstChild).toBeNull();
  });
});
