// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfirmOverlay } from './ConfirmOverlay';

vi.mock('next-intl', () => {
  const t = Object.assign((key: string) => key, { has: () => true });
  return { useTranslations: () => t };
});
vi.mock('@/providers/ChatProvider', () => ({ useChat: () => ({ confirmResponse: vi.fn() }) }));
vi.mock('../hooks/useConfirmTimeout', () => ({ useConfirmTimeout: () => 30 }));

const request = { requestId: 'req-1', action: 'delete', params: {} } as never;

describe('confirmOverlay focus trap', () => {
  afterEach(() => {
    cleanup();
  });

  it('starts on Cancel and wraps Tab back to the first control', () => {
    render(<ConfirmOverlay confirmRequest={request} />);
    const cancel = screen.getByRole('button', { name: 'cancel' });

    expect(document.activeElement).toBe(cancel);
    // A handled Tab calls preventDefault, so fireEvent returns false.
    expect(fireEvent.keyDown(cancel, { key: 'Tab' })).toBe(false);
  });

  it('wraps Shift+Tab from the first control to the last one', () => {
    render(<ConfirmOverlay confirmRequest={request} />);
    const first = screen.getByText('details');
    first.focus();

    expect(document.activeElement).toBe(first);
    expect(fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })).toBe(false);
  });

  it('leaves Tab alone between two middle controls', () => {
    render(<ConfirmOverlay confirmRequest={request} />);
    const confirm = screen.getByRole('button', { name: 'confirm' });
    confirm.focus();

    expect(fireEvent.keyDown(confirm, { key: 'Tab' })).toBe(true);
  });
});
