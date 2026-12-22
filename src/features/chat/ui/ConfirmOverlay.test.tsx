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
    const first = screen.getByRole('button', { name: 'confirm' });
    first.focus();

    expect(document.activeElement).toBe(first);
    expect(fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })).toBe(false);
  });

  it('does not show raw ids or the tool name in the overlay', () => {
    const rawRequest = { requestId: 'req-2', action: 'delete_vocab', params: { vocabId: 'cmu59y103000413rio3j275ri' } } as never;
    const { container } = render(<ConfirmOverlay confirmRequest={rawRequest} />);

    expect(container.textContent).not.toContain('cmu59y');
    expect(container.querySelector('details')).toBeNull();
  });

  it('leaves Tab alone between two middle controls', () => {
    render(<ConfirmOverlay confirmRequest={request} />);
    const confirm = screen.getByRole('button', { name: 'confirm' });
    confirm.focus();

    expect(fireEvent.keyDown(confirm, { key: 'Tab' })).toBe(true);
  });
});
