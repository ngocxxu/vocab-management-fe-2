// @vitest-environment jsdom
import type { TSrsSettings } from '@/types/srs-settings';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { updateSrsSettings } from '@/actions/srs-settings';
import { EFsrsDirection, EQuestionType } from '@/enum/vocab-trainer';
import { SrsDefaultsSection } from './SrsDefaultsSection';

// jsdom has no ResizeObserver; Radix Checkbox asks for one on mount.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

vi.mock('@/actions/srs-settings', () => ({ updateSrsSettings: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
// The timezone picker and the retention slider are not what these tests check; plain stand-ins keep the layout libraries out of jsdom.
vi.mock('@/components/ui/responsive-select', () => ({ ResponsiveSelect: () => null }));
vi.mock('@/components/ui/slider', () => ({ Slider: () => null }));

// Resolve keys against the real English strings, so the test reads the text a user sees.
vi.mock('next-intl', async () => {
  const { default: messages } = await import('@/locales/en.json');
  const lookup = (path: string[]) => path.reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
  const translate = (namespace?: string) => (key: string, values?: Record<string, number>) => {
    const text = lookup([...(namespace ? namespace.split('.') : []), ...key.split('.')]);
    if (typeof text !== 'string') {
      return key;
    }
    return text.replace(/\{(\w+)\}/g, (_match, name: string) => String(values?.[name] ?? `{${name}}`));
  };
  return { useTranslations: translate };
});

const SEPARATE_CARDS_SWITCH = 'Separate cards for each direction';
const SAVE_BUTTON = 'Save changes';

const savedSettings: TSrsSettings = {
  defaults: {
    desiredRetention: 0.9,
    directions: [EFsrsDirection.SOURCE_TO_TARGET],
    questionType: EQuestionType.FLIP_CARD,
    reminderEnabled: false,
  },
  timezone: 'Asia/Ho_Chi_Minh',
};

function settingsWithDirections(directions: EFsrsDirection[]): TSrsSettings {
  return { ...savedSettings, defaults: { ...savedSettings.defaults, directions } };
}

describe('srsDefaultsSection direction picker', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('shows the saved direction as checked and hides the switch for Source to target', () => {
    render(<SrsDefaultsSection settings={savedSettings} />);

    expect(screen.getByRole('radiogroup', { name: 'Direction' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: /Source to target/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByRole('switch', { name: SEPARATE_CARDS_SWITCH })).toBeNull();
  });

  it('shows the switch off for Mixed saved as one random card per word', () => {
    render(<SrsDefaultsSection settings={settingsWithDirections([EFsrsDirection.RANDOM])} />);

    expect(screen.getByRole('radio', { name: /Mixed/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('switch', { name: SEPARATE_CARDS_SWITCH }).getAttribute('aria-checked')).toBe('false');
  });

  it('shows the switch on for Mixed saved as two separate cards', () => {
    render(<SrsDefaultsSection settings={settingsWithDirections([EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE])} />);

    expect(screen.getByRole('radio', { name: /Mixed/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('switch', { name: SEPARATE_CARDS_SWITCH }).getAttribute('aria-checked')).toBe('true');
  });

  it('saves Target to source as the only direction', async () => {
    vi.mocked(updateSrsSettings).mockResolvedValue(settingsWithDirections([EFsrsDirection.TARGET_TO_SOURCE]));
    render(<SrsDefaultsSection settings={savedSettings} />);

    fireEvent.click(screen.getByRole('radio', { name: /Target to source/ }));
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON }));

    await waitFor(() => {
      expect(updateSrsSettings).toHaveBeenCalledWith(expect.objectContaining({
        defaults: expect.objectContaining({ directions: [EFsrsDirection.TARGET_TO_SOURCE] }),
      }));
    });
  });

  it('saves both directions when the switch is turned on under Mixed', async () => {
    vi.mocked(updateSrsSettings).mockResolvedValue(
      settingsWithDirections([EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE]),
    );
    render(<SrsDefaultsSection settings={settingsWithDirections([EFsrsDirection.RANDOM])} />);

    fireEvent.click(screen.getByRole('switch', { name: SEPARATE_CARDS_SWITCH }));
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON }));

    await waitFor(() => {
      expect(updateSrsSettings).toHaveBeenCalledWith(expect.objectContaining({
        defaults: expect.objectContaining({
          directions: [EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE],
        }),
      }));
    });
  });

  it('saves Random when the switch is turned off under Mixed', async () => {
    vi.mocked(updateSrsSettings).mockResolvedValue(settingsWithDirections([EFsrsDirection.RANDOM]));
    render(<SrsDefaultsSection settings={settingsWithDirections([EFsrsDirection.SOURCE_TO_TARGET, EFsrsDirection.TARGET_TO_SOURCE])} />);

    fireEvent.click(screen.getByRole('switch', { name: SEPARATE_CARDS_SWITCH }));
    fireEvent.click(screen.getByRole('button', { name: SAVE_BUTTON }));

    await waitFor(() => {
      expect(updateSrsSettings).toHaveBeenCalledWith(expect.objectContaining({
        defaults: expect.objectContaining({ directions: [EFsrsDirection.RANDOM] }),
      }));
    });
  });
});
