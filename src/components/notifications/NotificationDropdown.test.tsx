// @vitest-environment jsdom
import type { NotificationDropdownProps } from '@/types/notification';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationDropdown } from './NotificationDropdown';

// Resolve keys against the real English strings, as the other component tests do.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const translator = (namespace?: string) => (key: string, values: Record<string, string | number> = {}) => {
    const path = namespace ? `${namespace}.${key}` : key;
    const raw = path.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    const text = typeof raw === 'string' ? raw : path;
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name] ?? `{${name}}`));
  };
  return { useTranslations: translator };
});

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }) }));
vi.mock('@/actions', () => ({ getExam: vi.fn() }));
vi.mock('@/actions/notifications', () => ({ markAllNotificationsAsRead: vi.fn(async () => ({})), markNotificationAsRead: vi.fn(async () => ({})) }));
vi.mock('@/hooks/useIsBelowMd', () => ({ useIsBelowMd: () => false }));
vi.mock('@/libs/Logger', () => ({ logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const BUBBLE_TEXT = 'You have a new notification';

const renderBell = (count: number) => (
  <NotificationDropdown
    allNotifications={{ items: [] } as unknown as NotificationDropdownProps['allNotifications']}
    unreadNotifications={{ items: [] } as unknown as NotificationDropdownProps['unreadNotifications']}
    unreadCount={{ count } as unknown as NotificationDropdownProps['unreadCount']}
  />
);

describe('notification bell bubble', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('does not show the bubble for the count on first load', () => {
    render(renderBell(2));

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows the bubble when the unread count goes up, then hides it after 5 seconds', () => {
    const { rerender } = render(renderBell(0));

    rerender(renderBell(1));
    expect(screen.getByRole('status').textContent).toBe(BUBBLE_TEXT);

    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(screen.getByRole('status')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('does not show the bubble when the unread count goes down', () => {
    const { rerender } = render(renderBell(3));

    rerender(renderBell(1));

    expect(screen.queryByRole('status')).toBeNull();
  });
});
